import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const entry = path.resolve(__dirname, '../src/index.mjs');

const child = spawn(process.execPath, [entry], { stdio: ['pipe', 'pipe', 'inherit'] });

const responses = new Map();
let buffer = '';

child.stdout.on('data', (chunk) => {
  buffer += chunk.toString('utf8');
  let idx;
  while ((idx = buffer.indexOf('\n')) >= 0) {
    const line = buffer.slice(0, idx).trim();
    buffer = buffer.slice(idx + 1);
    if (!line) continue;
    const msg = JSON.parse(line);
    if (msg.id !== undefined) {
      const resolver = responses.get(msg.id);
      if (resolver) {
        responses.delete(msg.id);
        resolver(msg);
      }
    }
  }
});

function rpc(id, method, params = {}) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Timeout waiting for ${method}`)), 5000);
    responses.set(id, (msg) => {
      clearTimeout(timer);
      resolve(msg);
    });
    child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`);
  });
}

try {
  const initRes = await rpc(1, 'initialize', {
    protocolVersion: '2024-11-05',
    capabilities: {},
    clientInfo: { name: 'smoke-test', version: '1.0.0' },
  });
  assert.equal(initRes.result.serverInfo.name, 'nodusfalldb-mcp');

  const listRes = await rpc(2, 'tools/list');
  assert.equal(listRes.result.tools.length, 8);

  const calls = [
    ['get_release_status', {}],
    ['list_demo_loadouts', { element: 'frost' }],
    ['get_loadout_detail', { slug: 'beast-ranger' }],
    ['list_weapons', { playableOnly: false }],
    ['list_bosses', { category: 'all' }],
    ['get_boss_guide', { slug: 'qiongqi' }],
    ['simulate_demo_build', { heroSlug: 'blazing-duelist', divineSlot: 'support' }],
    ['check_pc_specs', { gpuVramGb: 12, ramGb: 32, hasSsd: true }],
  ];

  let id = 10;
  for (const [name, args] of calls) {
    const res = await rpc(id++, 'tools/call', { name, arguments: args });
    assert.equal(res.result.isError, false, `Tool ${name} returned error`);
    const payload = JSON.parse(res.result.content[0].text);
    assert.ok(payload && typeof payload === 'object', `Tool ${name} returned invalid JSON`);
  }

  console.log('SMOKE TEST PASSED: initialize + tools/list (8 tools) + 8/8 tools/call OK');
} finally {
  child.kill();
}
