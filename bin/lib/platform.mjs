// Diferencias entre sistemas: ejecutar `claude`, claves de proyecto de ~/.claude.json
// y carpetas de instalación estables.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync, spawn } from 'node:child_process';

// ---------- resolver y ejecutar claude ----------
const SHIM = /\.(cmd|bat)$/i;
const NATIVE_FIRST = ['.exe', '.com', '.cmd', '.bat'];

function isFile(f) { try { return fs.statSync(f).isFile(); } catch { return false; } }

// En Windows spawn no aplica PATHEXT: busca claude.exe/.com antes que el shim .cmd de npm.
export function resolveBin(bin, { platform = process.platform, env = process.env, exists = isFile } = {}) {
  if (platform !== 'win32') return bin;
  const hasSep = /[\\/]/.test(bin);
  const dirs = hasSep ? [''] : (env.PATH || env.Path || '').split(';').filter(Boolean);
  const hasExt = /\.[a-z0-9]+$/i.test(bin);
  const exts = hasExt ? [''] : NATIVE_FIRST;
  for (const d of dirs) for (const e of exts) {
    const cand = d ? path.win32.join(d, bin + e) : bin + e;
    if (exists(cand)) return cand;
  }
  return bin;
}

// Mismo esquema que cross-spawn: entrecomillar y escapar metacaracteres de cmd.exe.
const META = /([()\][%!^"`<>&|;, *?])/g;
export function escapeCmdArg(arg, doubleEscape = false) {
  let a = String(arg);
  if (/[\0\r\n]/.test(a)) throw new Error('Argumento no válido para cmd.exe (contiene saltos de línea o NUL)');
  a = a.replace(/(?=(\\+?)?)\1"/g, '$1$1\\"');
  a = a.replace(/(?=(\\+?)?)\1$/, '$1$1');
  a = `"${a}"`;
  a = a.replace(META, '^$1');
  if (doubleEscape) a = a.replace(META, '^$1');
  return a;
}
export function buildInvocation(bin, args, { platform = process.platform, env = process.env, exists } = {}) {
  const file = resolveBin(bin, { platform, env, exists });
  if (platform === 'win32' && SHIM.test(file)) {
    const dbl = /node_modules[\\/]\.bin[\\/][^\\/]+\.(cmd|bat)$/i.test(file);
    const cmd = String(file).replace(META, '^$1');
    const line = [cmd, ...args.map((a) => escapeCmdArg(a, dbl))].join(' ');
    return { command: env.ComSpec || 'cmd.exe', args: ['/d', '/s', '/c', `"${line}"`], options: { windowsVerbatimArguments: true } };
  }
  return { command: file, args, options: {} };
}
const claudeBin = () => process.env.CCX_CLAUDE_BIN || 'claude';

export function claudeRun(args, { timeout } = {}) {
  const inv = buildInvocation(claudeBin(), args);
  return spawnSync(inv.command, inv.args, { encoding: 'utf8', timeout, ...inv.options });
}
export function claudeSpawn(args, opts = {}) {
  const inv = buildInvocation(claudeBin(), args);
  return spawn(inv.command, inv.args, { ...opts, ...inv.options });
}
export const claudeBinName = claudeBin;

// ---------- claves de proyecto en ~/.claude.json ----------
// Claude Code guarda la ruta tal cual la ve; en Windows se han observado claves con \ y con /
// y con la unidad en mayúscula o minúscula para el mismo directorio (issues públicos de claude-code).
const isWinPath = (p) => /^[a-zA-Z]:([\\/]|$)/.test(p) || p.startsWith('\\\\');
export function normalizeKey(p) {
  let s = String(p).normalize('NFC');
  if (isWinPath(s)) {
    s = s.replace(/\\/g, '/').replace(/\/+$/, '');
    if (/^[a-zA-Z]:$/.test(s)) s += '/';
    s = s.toLowerCase(); // NTFS no distingue mayúsculas
  } else if (s.length > 1) s = s.replace(/\/+$/, '');
  return s;
}
export function matchingProjectKeys(cj, cwd) {
  const want = normalizeKey(cwd);
  return Object.keys(cj.projects || {}).filter((k) => normalizeKey(k) === want);
}
// Clave a usar: la exacta, si no la primera equivalente, si no una nueva.
// Formato nuevo en Windows: barras "/" y unidad tal cual (NO verificado; es el que usan las comprobaciones de confianza).
export function projectKeyFor(cj, cwd, platform = process.platform) {
  const keys = matchingProjectKeys(cj, cwd);
  if (keys.includes(cwd)) return cwd;
  if (keys.length) return keys[0];
  return platform === 'win32' ? cwd.replace(/\\/g, '/') : cwd;
}

// ---------- carpetas de instalación ----------
export function installDir({ env = process.env, platform = process.platform, home = os.homedir() } = {}) {
  if (env.CCX_INSTALL_DIR) return env.CCX_INSTALL_DIR;
  if (platform === 'win32') return path.win32.join(env.LOCALAPPDATA || path.win32.join(home, 'AppData', 'Local'), 'cc-stack');
  return path.posix.join(env.XDG_DATA_HOME || path.posix.join(home, '.local', 'share'), 'cc-stack');
}
export function shimDir({ env = process.env, platform = process.platform, home = os.homedir() } = {}) {
  if (env.CCX_BIN_DIR) return env.CCX_BIN_DIR;
  if (platform === 'win32') return path.win32.join(installDir({ env, platform, home }), 'shims');
  return path.posix.join(home, '.local', 'bin');
}
