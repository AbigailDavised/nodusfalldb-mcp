# NodusFallDB MCP Server (`nodusfalldb-mcp`)

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-abigaildavised-nodusfalldb-mcp-28a026cc/badge.svg)](https://www.tensorblock.co/mcp/servers/github-abigaildavised-nodusfalldb-mcp-28a026cc)

Standalone, zero-dependency read-only Model Context Protocol (MCP) server exposing structured reference data from [NodusFallDB](https://nodusfalldb.com/) for *Nodus Fall* (*Nodusfall* / 《源初之结》), HoYoverse's upcoming Unreal Engine 5 co-op action RPG.

Every tool response preserves NodusFallDB's three-tier evidence taxonomy:
- **Official Confirmed**: Release date status (unannounced as of Dec 2026), China NPPA approval (`国新出审〔2026〕2401号`, ISBN `978-7-498-17754-4`), MIIT ICP filing, PC launch confirmation, and zero character gacha confirmation.
- **Press Demo Observation**: Gamescom 2026 playtest observations covering 3 core combat archetypes across 4 demo loadouts, 5-slot combat bars, playable weapon classes (explicitly isolating the enemy-only Maldrake Knight spear), and 3 raid bosses (`Cleaver Fellstone`, `Qiongqi`, `Maldrake`).
- **Footage Frame / Engineering Estimate**: Clearly labeled UE5 hardware checks and demo frame-data notes that are never presented as finalized launch numbers.

## Quickstart

Run locally via Node.js (`>= 18`):

```bash
npx -y nodusfalldb-mcp
```

Add to Claude Desktop, Cursor, or any stdio MCP client:

```json
{
  "mcpServers": {
    "nodusfalldb": {
      "command": "npx",
      "args": ["-y", "nodusfalldb-mcp"]
    }
  }
}
```

## Available Read-Only Tools (8)

| Tool | Purpose |
| :--- | :--- |
| `get_release_status` | Returns official release date status (`NOT ANNOUNCED`), China NPPA/ICP regulatory records, PC confirmation, and monetization TBA status. |
| `list_demo_loadouts` | Lists Gamescom 2026 combat archetypes and 4 demo loadouts with optional element filtering (`frost`, `earth`, `storm`, `flame`). |
| `get_loadout_detail` | Returns the full 5-slot skill breakdown and co-op role for a specific demo loadout slug. |
| `list_weapons` | Returns the demo weapons matrix and explicitly flags the Maldrake Knight spear as enemy-only. |
| `list_bosses` | Lists the 3 Gamescom demo raid bosses and 4 official Mythic Fragments (`Huapi / Unbear`, `Sinkmaw`, `Nine-Tailed Fox`, `Three-Legged Golden Crow`). |
| `get_boss_guide` | Returns phase breakdowns, part-destruction targets, stagger behavior, and co-op tactics for a boss slug. |
| `simulate_demo_build` | Combines a demo loadout with a cross-class Divine Skill (`attack`, `defense`, `support`) and returns a `#hero=` link to https://nodusfalldb.com/builds/builder. |
| `check_pc_specs` | Evaluates user GPU VRAM, RAM, and SSD status against clearly labeled UE5 engineering targets while confirming official specs remain unannounced. |

## Reference Links

- Release & Regulatory Tracker: https://nodusfalldb.com/release-date
- Official FAQ & Platform Boundaries: https://nodusfalldb.com/faq
- Interactive 5-Slot Build Simulator: https://nodusfalldb.com/builds/builder
- Weapons Observation Matrix: https://nodusfalldb.com/database/weapons
- Boss Compendium & Mythic Fragments: https://nodusfalldb.com/bosses
- UE5 PC Spec Checker: https://nodusfalldb.com/system-requirements
- Curated 4K Gameplay Videos: https://nodusfalldb.com/media

## License & Disclaimer

MIT License. NodusFallDB is an independent, non-commercial community database unaffiliated with miHoYo / HoYoverse. Editorial contact: `admin@nodusfalldb.com`.
