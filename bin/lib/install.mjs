// ccx install / uninstall: sustituyen a install.sh y uninstall.sh y funcionan en macOS, Linux y Windows.
// Con npx el paquete vive en una caché temporal, así que se copia a una carpeta estable
// (XDG_DATA_HOME/cc-stack, ~/.local/share/cc-stack o %LOCALAPPDATA%\cc-stack) y todo apunta ahí.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { c, log, parseFlags, ask, isTTY } from './util.mjs';
import { claudeRun, installDir, shimDir } from './platform.mjs';

const MARKETPLACE = 'paulo-local';
const PLUGIN_ID = `cc-stack@${MARKETPLACE}`;
const COPY = ['bin', 'agents', 'skills', 'templates', '.claude-plugin', 'package.json', 'LICENSE'];
const MARKER = '.cc-stack-install';
const START = '<!-- cc-stack:start -->';
const END = '<!-- cc-stack:end -->';
const WIN = process.platform === 'win32';

const home = () => os.homedir();
const claudeDir = () => process.env.CLAUDE_CONFIG_DIR || path.join(home(), '.claude');
const same = (a, b) => { try { return fs.realpathSync(a) === fs.realpathSync(b); } catch { return false; } };

function copyPackage(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  if (same(src, dest)) return;
  for (const item of COPY) {
    const from = path.join(src, item); if (!fs.existsSync(from)) continue;
    const to = path.join(dest, item);
    fs.rmSync(to, { recursive: true, force: true });
    fs.cpSync(from, to, { recursive: true });
  }
}

// El .cmd vive en <dest>\shims y llama a ..\bin\<name>
const cmdShim = (name) => `@echo off\r\nnode "%~dp0..\\bin\\${name}" %*\r\n`;
function linkLaunchers(dest, binDir) {
  fs.mkdirSync(binDir, { recursive: true });
  for (const name of ['ccx', 'cx']) {
    const target = path.join(dest, 'bin', name);
    if (WIN) { fs.writeFileSync(path.join(binDir, `${name}.cmd`), cmdShim(name)); continue; }
    fs.chmodSync(target, 0o755);
    const link = path.join(binDir, name);
    let st = null; try { st = fs.lstatSync(link); } catch { /* no existe */ }
    if (st && !st.isSymbolicLink()) { log(c.y(`  ⚠ ${link} existe y no es un enlace; no lo toco`)); continue; }
    if (st) fs.unlinkSync(link);
    fs.symlinkSync(target, link);
  }
}
function inPath(dir) {
  const norm = (p) => (WIN ? p.toLowerCase() : p).replace(/[\\/]+$/, '');
  return (process.env.PATH || process.env.Path || '').split(path.delimiter).some((p) => p && norm(p) === norm(dir));
}

function addSnippet(root, dir) {
  const f = path.join(dir, 'CLAUDE.md');
  fs.mkdirSync(dir, { recursive: true });
  const cur = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '';
  if (cur.includes('cc-stack:start')) return false;
  if (cur) fs.copyFileSync(f, `${f}.bak-cc-stack`);
  fs.writeFileSync(f, `${cur}\n${fs.readFileSync(path.join(root, 'templates', 'CLAUDE.snippet.md'), 'utf8')}`);
  return f;
}

export async function cmdInstall(argv, root) {
  const dest = installDir(); const binDir = shimDir();
  log(c.b(`▸ cc-stack → config: ${claudeDir()}`));

  // 1. copia estable + lanzadores
  copyPackage(root, dest);
  fs.writeFileSync(path.join(dest, MARKER), 'cc-stack\n');
  log(`  ${c.g('✔')} ficheros en ${dest}`);
  linkLaunchers(dest, binDir);
  log(`  ${c.g('✔')} comandos ccx y cx en ${binDir}`);
  if (!inPath(binDir)) {
    log(c.y(`  ⚠ ${binDir} no está en tu PATH.`));
    if (WIN) log(`      PowerShell:  [Environment]::SetEnvironmentVariable('Path', [Environment]::GetEnvironmentVariable('Path','User') + ';${binDir}', 'User')`);
    else log(`      Añade a tu ~/.zshrc o ~/.bashrc:  export PATH="${binDir}:$PATH"`);
  }

  // 2. plugin desde la carpeta estable
  const add = claudeRun(['plugin', 'marketplace', 'add', dest]);
  if (!add.error) claudeRun(['plugin', 'marketplace', 'update', MARKETPLACE]);
  const inst = add.error ? add : claudeRun(['plugin', 'install', PLUGIN_ID]);
  if (!inst.error && inst.status === 0) log(`  ${c.g('✔')} plugin ${PLUGIN_ID} instalado`);
  else {
    log(c.y('  ⚠ No pude instalar el plugin desde la CLI. Dentro de Claude Code ejecuta:'));
    log(`      /plugin marketplace add ${dest}`);
    log(`      /plugin install ${PLUGIN_ID}`);
  }

  // 3. política de delegación en CLAUDE.md
  const f = addSnippet(dest, claudeDir());
  if (f) log(`  ${c.g('✔')} reparto de modelos añadido a ${f}`);

  // 4. catálogo, core, tool search y modelos (con la copia estable)
  const ccx = path.join(dest, 'bin', 'ccx');
  for (const sub of ['init', 'doctor']) {
    if (sub === 'doctor') log('');
    const r = spawnSync(process.execPath, [ccx, sub, ...(sub === 'init' ? argv : [])], { stdio: 'inherit' });
    if (r.status !== 0) process.exit(r.status ?? 1);
  }
}

export async function cmdUninstall(argv, root) {
  const { flags } = parseFlags(argv);
  const dest = installDir(); const binDir = shimDir();
  const ccx = path.join(fs.existsSync(path.join(dest, 'bin', 'ccx')) ? dest : root, 'bin', 'ccx');

  let restore = Boolean(flags.restore);
  if (!restore && !flags['no-restore'] && !flags.yes && isTTY) {
    restore = /^[sSyY]/.test(await ask('¿Devolver al ámbito usuario los MCPs que cc-stack movió al catálogo? [s/N] '));
  }
  if (restore) spawnSync(process.execPath, [ccx, 'restore'], { stdio: 'inherit' });

  const un = claudeRun(['plugin', 'uninstall', PLUGIN_ID]);
  if (!un.error && un.status === 0) log(`  ${c.g('✔')} plugin desinstalado`);
  else log(c.y(`  ⚠ Desinstala a mano dentro de Claude Code: /plugin uninstall ${PLUGIN_ID}`));

  const md = path.join(claudeDir(), 'CLAUDE.md');
  if (fs.existsSync(md)) {
    const txt = fs.readFileSync(md, 'utf8');
    if (txt.includes(START)) {
      fs.copyFileSync(md, `${md}.bak-cc-stack-uninstall`);
      fs.writeFileSync(md, txt.replace(new RegExp(`\\n?${START}[\\s\\S]*?${END}\\n?`), '\n'));
      log(`  ${c.g('✔')} bloque cc-stack retirado de ${md}`);
    }
  }

  // lanzadores: solo los que apuntan a esta instalación
  for (const name of ['ccx', 'cx']) {
    const p = path.join(binDir, WIN ? `${name}.cmd` : name);
    try {
      const st = fs.lstatSync(p);
      const ours = WIN
        ? fs.readFileSync(p, 'utf8').includes(`..\\bin\\${name}`)
        : st.isSymbolicLink() && path.resolve(path.dirname(p), fs.readlinkSync(p)).startsWith(path.resolve(dest));
      if (ours) fs.unlinkSync(p);
    } catch { /* no existe */ }
  }
  log(`  ${c.g('✔')} comandos ccx y cx retirados`);
  if (fs.existsSync(path.join(dest, MARKER))) {
    fs.rmSync(dest, { recursive: true, force: true });
    log(`  ${c.g('✔')} ${dest} eliminado`);
  }
  log(c.d(`  ℹ Quedan: el catálogo y los perfiles de cc-stack (por si reinstalas), ENABLE_TOOL_SEARCH y "model" en ${path.join(claudeDir(), 'settings.json')}, y las copias *.bak-cc-stack-*`));
}
