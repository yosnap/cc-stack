// Test de humo: ejecuta ccx contra un HOME falso y un `claude` simulado.
// Uso: node test/run.mjs
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { execFileSync } from 'node:child_process'; import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const HOME = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'cc-stack-')));
const PROJ = path.join(HOME, 'proj');
fs.mkdirSync(path.join(HOME, '.claude', 'agents'), { recursive: true }); fs.mkdirSync(PROJ);
const fake = path.join(ROOT, 'test', 'fake-claude.cjs'); fs.chmodSync(fake, 0o755);
const J = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const W = (f, o) => fs.writeFileSync(f, typeof o === 'string' ? o : JSON.stringify(o));
const ccx = (args, cwd = PROJ) => execFileSync(path.join(ROOT, 'bin', 'ccx'), args, {
  cwd, encoding: 'utf8', env: { ...process.env, HOME, CCX_CLAUDE_BIN: fake, CLAUDE_CONFIG_DIR: '', FAKE_CONNECTORS: 'Gmail,ElevenLabs,ElevenLabs (2),Zoom for Claude' },
});
let n = 0; const t = (name, fn) => { fn(); n++; console.log('  ✔', name); };

W(path.join(HOME, '.claude.json'), { mcpServers: {
  Context7: { type: 'stdio', command: 'npx', args: ['-y', '@upstash/context7-mcp'] },
  Bloom: { type: 'http', url: 'https://x/mcp', headers: { Authorization: 'Bearer S' } },
  ClickUp: { type: 'http', url: 'https://c/mcp' } } });
W(path.join(HOME, '.claude', 'settings.json'), { enabledPlugins: { 'ak@agentkit': true, 'design@x': true, 'video@y': true } });
W(path.join(HOME, '.claude', 'agents', 'fullstack-developer.md'), '---\nname: fullstack-developer\ndescription: x\n---\nbody\n');

t('init: catálogo, core, tool search, mover MCPs', () => {
  ccx(['init', '--core=ak@agentkit', '--keep=Context7']);
  const s = J(path.join(HOME, '.claude', 'settings.json'));
  assert.equal(s.env.ENABLE_TOOL_SEARCH, 'true'); assert.equal(s.model, 'opus');
  assert.deepEqual(s.enabledPlugins, { 'ak@agentkit': true, 'design@x': false, 'video@y': false, 'cc-stack@paulo-local': true });
  assert.deepEqual(Object.keys(J(path.join(HOME, '.claude.json')).mcpServers), ['Context7']);
  assert.equal(fs.statSync(path.join(HOME, '.config/cc-stack/catalog.json')).mode & 0o777, 0o600);
});
W(path.join(HOME, '.config/cc-stack/profiles.json'), { profiles: {
  bloom: { mcp: ['Bloom'], plugins: ['design@x'] }, pm: { mcp: ['ClickUp'], plugins: [] } } });

t('use: perfil + plugin suelto', () => {
  ccx(['use', 'bloom', 'plugin:video@y']);
  assert.deepEqual(Object.keys(J(path.join(HOME, '.claude.json')).projects[PROJ].mcpServers), ['Bloom']);
  assert.deepEqual(J(path.join(PROJ, '.claude/settings.local.json')).enabledPlugins, { 'design@x': true, 'video@y': true });
});
t('use: cambiar de perfil limpia lo anterior', () => {
  ccx(['use', 'pm']);
  assert.deepEqual(Object.keys(J(path.join(HOME, '.claude.json')).projects[PROJ].mcpServers), ['ClickUp']);
  assert.equal(J(path.join(PROJ, '.claude/settings.local.json')).enabledPlugins, undefined);
});
t('use: un MCP global no se duplica en local', () => {
  ccx(['use', 'mcp:Context7']);
  assert.deepEqual(J(path.join(PROJ, '.claude/cc-stack.json')).mcp, []);
});
t('models: override por proyecto', () => {
  ccx(['models', 'set', 'coder=opus', 'orchestrator=sonnet', 'pin.sonnet=claude-sonnet-x']);
  const s = J(path.join(PROJ, '.claude/settings.local.json'));
  assert.equal(s.model, 'sonnet'); assert.equal(s.env.ANTHROPIC_DEFAULT_SONNET_MODEL, 'claude-sonnet-x');
  assert.match(fs.readFileSync(path.join(PROJ, '.claude/agents/stack-coder.md'), 'utf8'), /^model: opus$/m);
});
t('models: reset de proyecto borra overrides', () => {
  ccx(['models', 'reset']);
  assert.ok(!fs.existsSync(path.join(PROJ, '.claude/agents/stack-coder.md')));
  assert.equal(J(path.join(PROJ, '.claude/settings.local.json')).model, undefined);
});
t('models: global + link de agente propio', () => {
  ccx(['models', 'set', 'coder=haiku', '--global']);
  ccx(['models', 'link', 'fullstack-developer', 'coder']);
  assert.match(fs.readFileSync(path.join(HOME, '.claude/agents/stack-coder.md'), 'utf8'), /^model: haiku$/m);
  assert.match(fs.readFileSync(path.join(HOME, '.claude/agents/fullstack-developer.md'), 'utf8'), /^model: haiku$/m);
  ccx(['models', 'reset', '--global']);
  assert.ok(!fs.existsSync(path.join(HOME, '.claude/agents/stack-coder.md')));
});
t('restore: devuelve MCPs al ámbito usuario', () => {
  ccx(['restore']);
  assert.deepEqual(Object.keys(J(path.join(HOME, '.claude.json')).mcpServers).sort(), ['Bloom', 'ClickUp', 'Context7']);
});
t('connectors: off --all --except, on, sin duplicados y resto intacto', () => {
  const cjf = path.join(HOME, '.claude.json'); const before = J(cjf);
  ccx(['connectors', 'off', '--all', '--except=gmail']);
  let d = J(cjf).projects[PROJ].disabledMcpServers;
  assert.deepEqual(d.sort(), ['claude.ai ElevenLabs', 'claude.ai ElevenLabs 2', 'claude.ai Zoom for Claude']);
  assert.deepEqual(J(cjf).mcpServers, before.mcpServers);
  ccx(['connectors', 'off', 'zoom', 'Gmail']);
  d = J(cjf).projects[PROJ].disabledMcpServers;
  assert.equal(d.length, 4); assert.equal(new Set(d).size, 4);
  ccx(['connectors', 'on', 'gmail']);
  assert.ok(!J(cjf).projects[PROJ].disabledMcpServers.includes('claude.ai Gmail'));
  assert.ok(fs.readdirSync(HOME).some((f) => f.startsWith('.claude.json.bak-ccx-')));
  assert.ok(!fs.readdirSync(HOME).some((f) => f.includes('.tmp-ccx-')));
  assert.match(ccx(['connectors']), /○.*Zoom for Claude/);
  assert.match(ccx(['status']), /conectores claude.ai apagados: .*Zoom/);
});
t('doctor y status no fallan', () => { ccx(['doctor']); ccx(['status']); });

fs.rmSync(HOME, { recursive: true, force: true });
console.log(`\n${n} tests OK`);
