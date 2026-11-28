// Utilidades compartidas de ccx: salida, JSON con copia previa, flags y preguntas.
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';

const useColor = !process.env.NO_COLOR && (process.env.FORCE_COLOR || process.stdout.isTTY);
const wrap = (o, k) => (s) => (useColor ? `\x1b[${o}m${s}\x1b[${k}m` : String(s));
export const c = {
  b: wrap(1, 0), d: wrap(2, 0), g: wrap(32, 0), y: wrap(33, 0), r: wrap(31, 0),
};
export const log = (...a) => console.log(...a);
export const die = (m, code = 1) => { console.error(c.r('✖ ') + m); process.exit(code); };
export const isTTY = Boolean(process.stdin.isTTY && process.stdout.isTTY);

export function readJSON(f, fallback) {
  try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) {
    if (e.code === 'ENOENT') return structuredClone(fallback);
    die(`No puedo leer ${f}: ${e.message}`);
  }
}
const backedUp = new Set();
export function backup(f) {
  if (backedUp.has(f) || !fs.existsSync(f)) return;
  const stamp = new Date().toISOString().slice(0, 10);
  const b = `${f}.bak-cc-stack-${stamp}`;
  if (!fs.existsSync(b)) fs.copyFileSync(f, b);
  backedUp.add(f);
}
export function writeJSON(f, data, { secret = false, bak = true } = {}) {
  fs.mkdirSync(path.dirname(f), { recursive: true });
  if (bak) backup(f);
  fs.writeFileSync(f, JSON.stringify(data, null, 2) + '\n', { mode: secret ? 0o600 : 0o644 });
  // En Windows chmod solo afecta al bit de solo lectura; los permisos reales vienen de la ACL del perfil.
  if (secret) { try { fs.chmodSync(f, 0o600); } catch { /* sin soporte */ } }
}
export function parseFlags(argv) {
  const flags = {}; const rest = [];
  for (const a of argv) {
    if (a.startsWith('--')) { const i = a.indexOf('='); if (i < 0) flags[a.slice(2)] = true; else flags[a.slice(2, i)] = a.slice(i + 1); } else rest.push(a);
  }
  return { flags, rest };
}
export async function ask(q) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const a = await rl.question(q); rl.close(); return a.trim();
}
