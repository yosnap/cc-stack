// Test de humo: ejecuta ccx contra un HOME falso y un `claude` simulado.
// Uso: node test/run.mjs
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
import { execFileSync } from 'node:child_process'; import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { normalizeKey, matchingProjectKeys, projectKeyFor, resolveBin, buildInvocation, escapeCmdArg, installDir, shimDir } from '../bin/lib/platform.mjs';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const HOME = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'cc-stack-')));
const PROJ = path.join(HOME, 'proj');
fs.mkdirSync(path.join(HOME, '.claude', 'agents'), { recursive: true }); fs.mkdirSync(PROJ);
const WIN = process.platform === 'win32';
const fakeJs = path.join(ROOT, 'test', 'fake-claude.cjs');
// En Windows spawn no ejecuta .cjs: se usa un shim .cmd, igual que el claude de npm.
let fake = fakeJs;
if (WIN) { fake = path.join(HOME, 'claude.cmd'); fs.writeFileSync(fake, `@echo off\r\nnode "${fakeJs}" %*\r\n`); } else fs.chmodSync(fakeJs, 0o755);
const FAKE_LOG = path.join(HOME, 'fake.log');
const INSTALL_DIR = path.join(HOME, 'stable', 'cc-stack'); const BIN_DIR = path.join(HOME, 'stable', 'bin');
const projEntry = (cj, cwd = PROJ) => cj.projects[projectKeyFor(cj, cwd)];
const J = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const W = (f, o) => fs.writeFileSync(f, typeof o === 'string' ? o : JSON.stringify(o));
const ENV = { ...process.env, HOME, USERPROFILE: HOME, CCX_CLAUDE_BIN: fake, CLAUDE_CONFIG_DIR: '', XDG_DATA_HOME: '', LOCALAPPDATA: '', FAKE_LOG,
  CCX_INSTALL_DIR: INSTALL_DIR, CCX_BIN_DIR: BIN_DIR, FAKE_CONNECTORS: 'Gmail,ElevenLabs,ElevenLabs (2),Zoom for Claude' };
const run = (script, args, cwd = PROJ) => execFileSync(process.execPath, [script, ...args], { cwd, encoding: 'utf8', env: ENV, stdio: ['ignore', 'pipe', 'pipe'] });
const ccx = (args, cwd = PROJ) => run(path.join(ROOT, 'bin', 'ccx'), args, cwd);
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
  if (!WIN) assert.equal(fs.statSync(path.join(HOME, '.config/cc-stack/catalog.json')).mode & 0o777, 0o600);
});
W(path.join(HOME, '.config/cc-stack/profiles.json'), { profiles: {
  bloom: { mcp: ['Bloom'], plugins: ['design@x'] }, pm: { mcp: ['ClickUp'], plugins: [] } } });

t('use: perfil + plugin suelto', () => {
  ccx(['use', 'bloom', 'plugin:video@y']);
  assert.deepEqual(Object.keys(projEntry(J(path.join(HOME, '.claude.json'))).mcpServers), ['Bloom']);
  assert.deepEqual(J(path.join(PROJ, '.claude/settings.local.json')).enabledPlugins, { 'design@x': true, 'video@y': true });
});
t('use: cambiar de perfil limpia lo anterior', () => {
  ccx(['use', 'pm']);
  assert.deepEqual(Object.keys(projEntry(J(path.join(HOME, '.claude.json'))).mcpServers), ['ClickUp']);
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
  let d = projEntry(J(cjf)).disabledMcpServers;
  assert.deepEqual(d.sort(), ['claude.ai ElevenLabs', 'claude.ai ElevenLabs 2', 'claude.ai Zoom for Claude']);
  assert.deepEqual(J(cjf).mcpServers, before.mcpServers);
  ccx(['connectors', 'off', 'zoom', 'Gmail']);
  d = projEntry(J(cjf)).disabledMcpServers;
  assert.equal(d.length, 4); assert.equal(new Set(d).size, 4);
  ccx(['connectors', 'on', 'gmail']);
  assert.ok(!projEntry(J(cjf)).disabledMcpServers.includes('claude.ai Gmail'));
  assert.ok(fs.readdirSync(HOME).some((f) => f.startsWith('.claude.json.bak-ccx-')));
  assert.ok(!fs.readdirSync(HOME).some((f) => f.includes('.tmp-ccx-')));
  assert.match(ccx(['connectors']), /○.*Zoom for Claude/);
  assert.match(ccx(['status']), /conectores claude.ai apagados: .*Zoom/);
});
t('doctor y status no fallan', () => { ccx(['doctor']); ccx(['status']); });

// ---- claves de proyecto estilo Windows (función pura, vale en cualquier sistema) ----
t('claves de proyecto: separadores, unidad en mayúscula y NFC', () => {
  const cj = { projects: { 'c:/Users/Ana/proj': { a: 1 }, 'D:\\Work\\x\\': {}, '/home/u/caf\u00e9': {} } };
  assert.equal(normalizeKey('C:\\Users\\Ana\\proj'), normalizeKey('c:/Users/Ana/proj/'));
  assert.deepEqual(matchingProjectKeys(cj, 'C:\\Users\\Ana\\proj'), ['c:/Users/Ana/proj']);
  assert.deepEqual(matchingProjectKeys(cj, 'd:/work/x'), ['D:\\Work\\x\\']);
  assert.deepEqual(matchingProjectKeys(cj, '/home/u/cafe\u0301'), ['/home/u/caf\u00e9']);
  assert.equal(matchingProjectKeys(cj, '/home/U/caf\u00e9').length, 0); // POSIX distingue mayúsculas
  assert.equal(projectKeyFor(cj, 'E:\\n\\p', 'win32'), 'E:/n/p'); // clave nueva: barras (no verificado)
  assert.equal(projectKeyFor(cj, '/x/y', 'linux'), '/x/y');
});
t('claves de proyecto: connectors off/on con la clave estilo Windows ya existente', () => {
  const f = path.join(HOME, '.claude.json'); const cj = J(f);
  const alt = PROJ.replace(/\\/g, '/').replace(/^([a-z]):/, (m, d) => d.toUpperCase() + ':');
  if (alt === PROJ) { delete cj.projects[PROJ]; cj.projects[alt + '/'] = { disabledMcpServers: [] }; W(f, cj); }
  ccx(['connectors', 'off', 'gmail']);
  const j = J(f); const keys = matchingProjectKeys(j, PROJ);
  assert.equal(keys.length, 1); assert.ok(j.projects[keys[0]].disabledMcpServers.includes('claude.ai Gmail'));
});
t('windows: resolución de claude y escape para cmd.exe', () => {
  const ex = (p) => ['C:\\npm\\claude.cmd', 'C:\\npm\\claude.exe', 'C:\\bin\\claude.cmd'].includes(p);
  const env = { PATH: 'C:\\npm;C:\\bin', ComSpec: 'cmd.exe' };
  assert.equal(resolveBin('claude', { platform: 'win32', env, exists: ex }), 'C:\\npm\\claude.exe'); // .exe antes que .cmd en la misma carpeta
  assert.equal(resolveBin('claude', { platform: 'linux', env }), 'claude');
  const inv = buildInvocation('claude', ['mcp', 'add-json', 'x', '{"a":"b & c|%d"}'], { platform: 'win32', env: { PATH: 'C:\\bin', ComSpec: 'cmd.exe' }, exists: ex });
  assert.equal(inv.command, 'cmd.exe'); assert.deepEqual(inv.args.slice(0, 3), ['/d', '/s', '/c']); assert.ok(inv.options.windowsVerbatimArguments);
  assert.ok(!/[^^][&|]/.test(inv.args[3].replace(/\^./g, '')), 'metacaracteres sin escapar: ' + inv.args[3]);
  assert.throws(() => escapeCmdArg('a\nb'));
  assert.equal(escapeCmdArg('a b'), '^"a^ b^"');
});

// ---- install / uninstall en un HOME temporal ----
const CD = path.join(HOME, '.claude'); const MD = path.join(CD, 'CLAUDE.md');
t('install: copia estable, lanzadores, plugin, snippet con copia previa e init', () => {
  W(MD, '# mío\n');
  const out = run(path.join(ROOT, 'bin', 'ccx'), ['install', '--core=ak@agentkit', '--keep=Context7', '--yes']);
  assert.match(out, /plugin cc-stack@paulo-local instalado/);
  for (const f of ['bin/ccx', 'bin/cx', 'bin/lib/install.mjs', 'package.json', '.claude-plugin/marketplace.json', 'templates/CLAUDE.snippet.md', 'agents/stack-coder.md', '.cc-stack-install'])
    assert.ok(fs.existsSync(path.join(INSTALL_DIR, f)), f);
  assert.ok(!fs.existsSync(path.join(INSTALL_DIR, 'test')));
  assert.ok(fs.existsSync(path.join(BIN_DIR, WIN ? 'ccx.cmd' : 'ccx')) && fs.existsSync(path.join(BIN_DIR, WIN ? 'cx.cmd' : 'cx')));
  if (!WIN) assert.equal(fs.realpathSync(path.join(BIN_DIR, 'ccx')), fs.realpathSync(path.join(INSTALL_DIR, 'bin', 'ccx')));
  const log = fs.readFileSync(FAKE_LOG, 'utf8');
  assert.ok(log.includes(JSON.stringify(['plugin', 'marketplace', 'add', INSTALL_DIR])));
  assert.ok(log.includes(JSON.stringify(['plugin', 'install', 'cc-stack@paulo-local'])));
  assert.match(fs.readFileSync(MD, 'utf8'), /cc-stack:start/);
  assert.equal(fs.readFileSync(MD + '.bak-cc-stack', 'utf8'), '# mío\n');
  assert.equal(J(path.join(CD, 'settings.json')).env.ENABLE_TOOL_SEARCH, 'true');
});
t('install: repetir no duplica el bloque y los lanzadores funcionan', () => {
  run(path.join(ROOT, 'bin', 'ccx'), ['install', '--yes']);
  assert.equal(fs.readFileSync(MD, 'utf8').split('cc-stack:start').length, 2);
  assert.equal(run(path.join(INSTALL_DIR, 'bin', 'ccx'), ['version']).trim(), J(path.join(ROOT, 'package.json')).version);
  assert.match(run(path.join(INSTALL_DIR, 'bin', 'cx'), ['--version']), /^/); // cx = ccx launch → fake claude
  assert.ok(fs.readFileSync(FAKE_LOG, 'utf8').includes(JSON.stringify(['--version'])));
});
t('uninstall: quita plugin, bloque, lanzadores y carpeta estable', () => {
  const out = run(path.join(INSTALL_DIR, 'bin', 'ccx'), ['uninstall', '--no-restore']);
  assert.match(out, /plugin desinstalado/);
  assert.ok(!fs.readFileSync(MD, 'utf8').includes('cc-stack:start'));
  assert.match(fs.readFileSync(MD, 'utf8'), /# mío/);
  assert.ok(!fs.existsSync(INSTALL_DIR));
  assert.ok(!fs.existsSync(path.join(BIN_DIR, WIN ? 'ccx.cmd' : 'ccx')));
  assert.ok(fs.readFileSync(FAKE_LOG, 'utf8').includes(JSON.stringify(['plugin', 'uninstall', 'cc-stack@paulo-local'])));
  assert.ok(fs.existsSync(path.join(HOME, '.config/cc-stack/catalog.json')));
});
t('rutas de instalación por sistema', () => {
  assert.equal(installDir({ env: { LOCALAPPDATA: 'C:\\L' }, platform: 'win32', home: 'C:\\h' }), 'C:\\L\\cc-stack');
  assert.equal(shimDir({ env: {}, platform: 'win32', home: 'C:\\h' }), 'C:\\h\\AppData\\Local\\cc-stack\\shims');
  assert.equal(installDir({ env: { XDG_DATA_HOME: '/x' }, platform: 'linux', home: '/h' }), '/x/cc-stack');
  assert.equal(shimDir({ env: {}, platform: 'darwin', home: '/h' }), '/h/.local/bin');
});

fs.rmSync(HOME, { recursive: true, force: true });
console.log(`\n${n} tests OK`);
