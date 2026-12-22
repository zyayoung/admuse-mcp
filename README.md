# admuse-mcp

MCP server that lets **any MCP client** (Claude Desktop, ChatGPT connectors, Cursor, Windsurf) plan and drive [Tencent Admuse](https://github.com/Tencent/Admuse) — the open-source agent-skill pack that turns one product photo into a high-performing video ad.

## Tools
- `admuse_plan_ad` — returns a matched recipe (sample + persona + effects) and the exact prompt to run
- `admuse_catalog` — 123 real outperforming-ad samples
- `admuse_personas` — 119 consumer personas
- `admuse_skill_instructions` — full skill workflow

## Claude Desktop config
```json
{
  "mcpServers": {
    "admuse": {
      "command": "npx",
      "args": ["-y", "@zyayoung/admuse-mcp"]
    }
  }
}
```

Or from source: `node index.js` over stdio.

Data is fetched live from the Tencent/Admuse repo (Apache-2.0), so recipes stay in sync.
