#!/usr/bin/env node
/**
 * NodusFallDB Read-Only MCP Server (Standalone Stdio, Zero Dependencies)
 * Canonical Reference: https://nodusfalldb.com
 */

import readline from 'node:readline';
import {
  STATUTORY_FACTS,
  DEMO_LOADOUTS,
  WEAPON_MATRIX,
  BOSSES_AND_MYTHIC_FRAGMENTS,
  CROSS_CLASS_DIVINE_SKILLS,
} from './data.mjs';

const SERVER_INFO = {
  name: 'nodusfalldb-mcp',
  version: '1.0.0',
};

const PROTOCOL_VERSION = '2024-11-05';

const READ_ONLY_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
};

const TOOLS = [
  {
    name: 'get_release_status',
    description:
      'Return official Nodus Fall release date status (unannounced as of Dec 2026), China NPPA ISBN approval (#2026-2401), MIIT ICP filing, PC launch confirmation, zero character gacha status, and unconfirmed PS5/mobile/crossplay boundaries.',
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: false,
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: 'list_demo_loadouts',
    description:
      'List Gamescom 2026 playtest combat archetypes and 4 observed demo loadouts (with optional element filter: frost, earth, storm, flame). Clearly separates demo observations from unannounced final launch roster.',
    inputSchema: {
      type: 'object',
      properties: {
        element: {
          type: 'string',
          enum: ['frost', 'earth', 'storm', 'flame'],
          description: 'Optional elemental affinity filter.',
        },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: 'get_loadout_detail',
    description:
      'Retrieve full 5-slot combat skill breakdown, co-op role, and evidence-tiered mechanics for a specific Gamescom demo loadout slug.',
    inputSchema: {
      type: 'object',
      properties: {
        slug: {
          type: 'string',
          enum: ['divine-sorceress', 'iron-vanguard', 'beast-ranger', 'blazing-duelist'],
          description: 'Demo loadout slug.',
        },
      },
      required: ['slug'],
      additionalProperties: false,
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: 'list_weapons',
    description:
      'Return the Gamescom 2026 weapon observation matrix, distinguishing playable demo weapon classes from the enemy-only Maldrake Knight spear.',
    inputSchema: {
      type: 'object',
      properties: {
        playableOnly: {
          type: 'boolean',
          description: 'When true, omits enemy-only sightings such as the Maldrake Knight spear.',
        },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: 'list_bosses',
    description:
      'List the 3 Gamescom 2026 playable raid bosses and 4 official Mythic Fragments / lore entries (including Huapi/Unbear and Sinkmaw).',
    inputSchema: {
      type: 'object',
      properties: {
        category: {
          type: 'string',
          enum: ['all', 'demo_boss', 'mythic_fragment'],
          description: 'Filter by playable demo boss or official lore/Mythic Fragment entry.',
        },
      },
      additionalProperties: false,
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: 'get_boss_guide',
    description:
      'Get phase breakdown, part-destruction rules, stagger behavior, and co-op tactics for a specific Nodus Fall boss or Mythic Fragment slug.',
    inputSchema: {
      type: 'object',
      properties: {
        slug: {
          type: 'string',
          description:
            'Boss slug: cleaver-fellstone, qiongqi, maldrake, huapi-unbear-masked-beast, lili-earth-behemoth, nine-tailed-fox, or three-legged-golden-crow.',
        },
      },
      required: ['slug'],
      additionalProperties: false,
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: 'simulate_demo_build',
    description:
      'Generate an evidence-labeled 5-slot Gamescom demo build plan combining a demo loadout with a cross-class Divine Skill (attack, defense, or support) and return a direct NodusFallDB #hero= simulator link.',
    inputSchema: {
      type: 'object',
      properties: {
        heroSlug: {
          type: 'string',
          enum: ['divine-sorceress', 'iron-vanguard', 'beast-ranger', 'blazing-duelist'],
          description: 'Observed Gamescom demo loadout slug.',
        },
        divineSlot: {
          type: 'string',
          enum: ['attack', 'defense', 'support'],
          description: 'Cross-class Divine Skill slot selection.',
        },
      },
      required: ['heroSlug'],
      additionalProperties: false,
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
  {
    name: 'check_pc_specs',
    description:
      'Evaluate PC hardware readiness against NodusFallDB UE5 engineering estimates (1080p60 / 1440p60) while explicitly disclosing that HoYoverse has NOT announced official PC specs.',
    inputSchema: {
      type: 'object',
      properties: {
        gpuVramGb: {
          type: 'number',
          description: 'Dedicated GPU VRAM in gigabytes (e.g., 8, 12, 16).',
        },
        ramGb: {
          type: 'number',
          description: 'System RAM in gigabytes (e.g., 16, 32).',
        },
        hasSsd: {
          type: 'boolean',
          description: 'Whether the system has an NVMe or SATA SSD for UE5 asset streaming.',
        },
      },
      required: ['gpuVramGb', 'ramGb', 'hasSsd'],
      additionalProperties: false,
    },
    annotations: READ_ONLY_ANNOTATIONS,
  },
];

function handleToolCall(name, args = {}) {
  switch (name) {
    case 'get_release_status':
      return STATUTORY_FACTS;

    case 'list_demo_loadouts': {
      const items = args.element
        ? DEMO_LOADOUTS.filter((d) => d.element === args.element)
        : DEMO_LOADOUTS;
      return {
        taxonomyNote:
          '[Press Demo Observation] Gamescom 2026 showed 3 core combat archetypes across 4 observed demo loadouts. Official launch character names and final roster size are unannounced.',
        count: items.length,
        loadouts: items.map(({ id, slug, name: n, archetype, role, element, difficulty, weapon, coopRole, url }) => ({
          id,
          slug,
          name: n,
          archetype,
          role,
          element,
          difficulty,
          weapon,
          coopRole,
          url,
        })),
        referenceUrl: 'https://nodusfalldb.com/characters',
      };
    }

    case 'get_loadout_detail': {
      const found = DEMO_LOADOUTS.find((d) => d.slug === args.slug);
      if (!found) return { error: `Unknown loadout slug: ${args.slug}` };
      return {
        ...found,
        boundary:
          'Demo observation from Gamescom 2026 closed playtest. Official names, cooldowns, and launch scaling are unannounced.',
      };
    }

    case 'list_weapons': {
      const rows = args.playableOnly
        ? WEAPON_MATRIX.filter((w) => w.playableConfirmedInDemo)
        : WEAPON_MATRIX;
      return {
        count: rows.length,
        weapons: rows,
        referenceUrl: 'https://nodusfalldb.com/database/weapons',
      };
    }

    case 'list_bosses': {
      const cat = args.category || 'all';
      const rows =
        cat === 'all'
          ? BOSSES_AND_MYTHIC_FRAGMENTS
          : BOSSES_AND_MYTHIC_FRAGMENTS.filter((b) => b.category === cat);
      return {
        summary: '3 Gamescom demo raid bosses + 4 official Mythic Fragments / lore entries',
        count: rows.length,
        entries: rows.map(({ slug, name: n, category, evidenceTier, dangerLevel, url }) => ({
          slug,
          name: n,
          category,
          evidenceTier,
          dangerLevel,
          url,
        })),
        referenceUrl: 'https://nodusfalldb.com/bosses',
      };
    }

    case 'get_boss_guide': {
      const found = BOSSES_AND_MYTHIC_FRAGMENTS.find((b) => b.slug === args.slug);
      if (!found) return { error: `Unknown boss or mythic entry slug: ${args.slug}` };
      return found;
    }

    case 'simulate_demo_build': {
      const hero = DEMO_LOADOUTS.find((d) => d.slug === args.heroSlug);
      if (!hero) return { error: `Unknown heroSlug: ${args.heroSlug}` };
      const divineKey = args.divineSlot || (hero.slug === 'iron-vanguard' ? 'defense' : hero.slug === 'divine-sorceress' ? 'support' : 'attack');
      const divine = CROSS_CLASS_DIVINE_SKILLS[divineKey] || CROSS_CLASS_DIVINE_SKILLS.attack;
      return {
        evidenceLabel: 'DEMO ESTIMATE — PRESS DEMO MECHANICS + FRAME ESTIMATE (NOT OFFICIAL FINAL LAUNCH DATA)',
        loadout: hero.name,
        archetype: hero.archetype,
        weapon: hero.weapon,
        fiveSlotBar: hero.skills.slice(0, 4).concat([
          {
            slot: 'Divine Slot (Cross-Class)',
            name: divine.name,
            note: `${divine.role}. ${divine.note}`,
          },
        ]),
        coopRole: hero.coopRole,
        simulatorUrl: `https://nodusfalldb.com/builds/builder#hero=${hero.slug}`,
      };
    }

    case 'check_pc_specs': {
      const vram = Number(args.gpuVramGb);
      const ram = Number(args.ramGb);
      const hasSsd = Boolean(args.hasSsd);
      let tier = 'Below UE5 1080p60 Engineering Baseline';
      if (vram >= 12 && ram >= 32 && hasSsd) {
        tier = 'Estimated 1440p60 High UE5 Target Ready';
      } else if (vram >= 8 && ram >= 16 && hasSsd) {
        tier = 'Estimated 1080p60 UE5 Baseline Ready (RTX 3060 / RX 6600 XT class)';
      }
      return {
        officialSpecsStatus: 'NOT ANNOUNCED as of December 2026',
        evidenceLabel: 'UE5 ENGINEERING ESTIMATE — NOT OFFICIAL HOYOVERSE SPECIFICATIONS',
        input: { gpuVramGb: vram, ramGb: ram, hasSsd },
        assessment: tier,
        recommendations: [
          !hasSsd ? 'Upgrade to an SSD; Unreal Engine 5 open-world streaming heavily penalizes HDDs.' : 'SSD detected for UE5 asset streaming.',
          ram < 16 ? '16 GB RAM is the expected UE5 baseline; upgrade recommended.' : 'System RAM meets estimated 16 GB+ UE5 baseline.',
          vram < 8 ? '8 GB+ VRAM GPU is recommended for stable 1080p UE5 rendering.' : 'GPU VRAM meets estimated 8 GB+ UE5 baseline.',
        ],
        interactiveCheckerUrl: 'https://nodusfalldb.com/system-requirements',
      };
    }

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

function send(msg) {
  process.stdout.write(`${JSON.stringify(msg)}\n`);
}

const rl = readline.createInterface({
  input: process.stdin,
  crlfDelay: Infinity,
});

rl.on('line', (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let req;
  try {
    req = JSON.parse(trimmed);
  } catch {
    send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
    return;
  }

  const { id, method, params } = req;
  if (method === 'notifications/initialized') return;

  try {
    if (method === 'initialize') {
      send({
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: PROTOCOL_VERSION,
          capabilities: { tools: {} },
          serverInfo: SERVER_INFO,
        },
      });
      return;
    }

    if (method === 'ping') {
      send({ jsonrpc: '2.0', id, result: {} });
      return;
    }

    if (method === 'tools/list') {
      send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
      return;
    }

    if (method === 'tools/call') {
      const toolName = params?.name;
      const toolArgs = params?.arguments || {};
      const data = handleToolCall(toolName, toolArgs);
      send({
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
          isError: Boolean(data?.error),
        },
      });
      return;
    }

    if (id !== undefined) {
      send({
        jsonrpc: '2.0',
        id,
        error: { code: -32601, message: `Method not found: ${method}` },
      });
    }
  } catch (err) {
    if (id !== undefined) {
      send({
        jsonrpc: '2.0',
        id,
        error: { code: -32603, message: err?.message || 'Internal error' },
      });
    }
  }
});
