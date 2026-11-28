#!/usr/bin/env node
// Simula `claude mcp add-json|remove` y `claude plugin …` sobre $HOME/.claude.json
const fs = require('fs');
const a = process.argv.slice(2);
if (process.env.FAKE_LOG) fs.appendFileSync(process.env.FAKE_LOG, JSON.stringify(a) + '\n');
if (a[0] === 'plugin') process.exit(0);
const f = process.env.CCX_CLAUDE_JSON || ((process.env.HOME || process.env.USERPROFILE) + '/.claude.json');
const j = JSON.parse(fs.readFileSync(f, 'utf8'));
const scope = a[a.indexOf('-s') + 1];
const cwd = process.cwd();
if (a[0] === 'mcp' && a[1] === 'list') {
  console.log('Checking MCP server health…\n');
  for (const n of (process.env.FAKE_CONNECTORS || '').split(',').filter(Boolean)) console.log(`claude.ai ${n}: https://x/mcp - ✔ Connected`);
  console.log('plugin:engram:engram: engram mcp - ✔ Connected');
  process.exit(0);
}
if (a[0] === 'mcp' && a[1] === 'remove') {
  const bag = scope === 'user' ? j.mcpServers : j.projects?.[cwd]?.mcpServers;
  if (!bag || !bag[a[2]]) process.exit(1);
  delete bag[a[2]];
} else if (a[0] === 'mcp' && a[1] === 'add-json') {
  if (scope === 'user') (j.mcpServers ||= {})[a[2]] = JSON.parse(a[3]);
  else ((j.projects ||= {})[cwd] ||= {}).mcpServers ||= {}, (j.projects[cwd].mcpServers[a[2]] = JSON.parse(a[3]));
}
fs.writeFileSync(f, JSON.stringify(j, null, 2));
