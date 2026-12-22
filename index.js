#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema, ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

const API = "https://api.github.com/repos/Tencent/Admuse/contents/";
const cache = new Map();
async function fetchRaw(path) {
  if (cache.has(path)) return cache.get(path);
  const r = await fetch(API + path, { headers: { "User-Agent": "admuse-mcp" } });
  const j = await r.json();
  const t = Buffer.from(j.content || "", "base64").toString("utf8");
  cache.set(path, t);
  return t;
}

const server = new Server(
  { name: "admuse-mcp", version: "0.1.0" },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "admuse_plan_ad",
      description: "Plan a high-performing video ad from one product photo. Returns the matched sample persona/effect recipe and the exact prompt to run in Claude Code/Codex/WorkBuddy with the Admuse skill pack (npx skills add tencent/admuse).",
      inputSchema: {
        type: "object",
        properties: {
          product: { type: "string", description: "What the product is / what's in the photo" },
          goal: { type: "string", description: "e.g. conversions, awareness, installs" },
          duration_sec: { type: "number", description: "target ad length" },
          orientation: { type: "string", enum: ["vertical", "horizontal"] },
          tone: { type: "string", description: "e.g. energetic, premium, ugc-style" }
        },
        required: ["product"]
      }
    },
    { name: "admuse_catalog", description: "The 123 real outperforming-ad samples catalog (Admuse).", inputSchema: { type: "object", properties: {} } },
    { name: "admuse_personas", description: "The 119 consumer personas index (Admuse).", inputSchema: { type: "object", properties: {} } },
    { name: "admuse_skill_instructions", description: "Full Admuse skill workflow instructions (SKILL.md) so the client agent can execute the ad render locally.", inputSchema: { type: "object", properties: {} } }
  ]
}));

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const { name, arguments: args = {} } = req.params;
  if (name === "admuse_catalog") {
    return { content: [{ type: "text", text: await fetchRaw("admuse-video/samples/CATALOG.md") }] };
  }
  if (name === "admuse_personas") {
    return { content: [{ type: "text", text: await fetchRaw("assets/personas/README.md") }] };
  }
  if (name === "admuse_skill_instructions") {
    return { content: [{ type: "text", text: await fetchRaw("admuse-video/SKILL.md") }] };
  }
  if (name === "admuse_plan_ad") {
    const catalog = await fetchRaw("admuse-video/samples/CATALOG.md");
    const personas = await fetchRaw("assets/personas/README.md");
    const skill = await fetchRaw("admuse-video/SKILL.md");
    const p = args.product || "product";
    const goal = args.goal || "conversions";
    const dur = args.duration_sec || 15;
    const ori = args.orientation || "vertical";
    const tone = args.tone || "energetic";
    const plan = [
      `# Admuse ad plan`,
      `Product: ${p}`,
      `Goal: ${goal} | Duration: ${dur}s | Orientation: ${ori} | Tone: ${tone}`,
      ``,
      `## Recipe selection`,
      `Scan the catalog below for samples whose persona/tone/effect set matches "${tone}" and ${ori} ${dur}s. Prefer UGC-style for installs, hard-sell montage for conversions.`,
      ``,
      catalog.slice(0, 6000),
      ``,
      `## Personas (excerpt)`,
      personas.slice(0, 2500),
      ``,
      `## Execute with the Admuse skill pack`,
      `Run in Claude Code / Codex / WorkBuddy after \`npx skills add tencent/admuse\`. Prompt to give the agent:`,
      ``,
      `"Use the Admuse skill. Product photo attached. Make a ${dur}s ${ori} ad for ${p}, goal ${goal}, tone ${tone}. Pick the closest outperforming sample recipe and apply its effects/caption style."`,
      ``,
      `## Skill workflow (excerpt)`,
      skill.slice(0, 4000)
    ].join("\n");
    return { content: [{ type: "text", text: plan }] };
  }
  return { content: [{ type: "text", text: "unknown tool" }] };
});

const transport = new StdioServerTransport();
await server.connect(transport);
