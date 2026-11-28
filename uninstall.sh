#!/usr/bin/env bash
# Desinstala cc-stack de la config actual (CLAUDE_CONFIG_DIR=… para otra cuenta).
# No borra ~/.config/cc-stack (perfiles y catálogo) por si reinstalas.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
CLAUDE_DIR="${CLAUDE_CONFIG_DIR:-$HOME/.claude}"

read -r -p "¿Devolver al ámbito usuario los MCPs que cc-stack movió al catálogo? [s/N] " r
[[ "$r" =~ ^[sS]$ ]] && "$ROOT/bin/ccx" restore

claude plugin uninstall cc-stack@paulo-local >/dev/null 2>&1 && echo "  ✔ plugin desinstalado" \
  || echo "  ⚠ Desinstala a mano dentro de Claude Code: /plugin uninstall cc-stack@paulo-local"

if [ -f "$CLAUDE_DIR/CLAUDE.md" ] && grep -q "cc-stack:start" "$CLAUDE_DIR/CLAUDE.md"; then
  sed -i.bak-cc-stack-uninstall '/<!-- cc-stack:start -->/,/<!-- cc-stack:end -->/d' "$CLAUDE_DIR/CLAUDE.md"
  echo "  ✔ bloque cc-stack retirado de $CLAUDE_DIR/CLAUDE.md"
fi

for b in ccx cx; do [ -L "$HOME/.local/bin/$b" ] && rm "$HOME/.local/bin/$b"; done
echo "  ✔ comandos ccx y cx retirados"
echo "  ℹ Quedan: ~/.config/cc-stack, ENABLE_TOOL_SEARCH y \"model\" en $CLAUDE_DIR/settings.json, y backups *.bak-cc-stack-*"
