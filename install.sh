#!/usr/bin/env bash
# Instala cc-stack para la cuenta/config actual de Claude Code.
# Para otra cuenta con su propia carpeta: CLAUDE_CONFIG_DIR=/ruta ./install.sh
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
CLAUDE_DIR="${CLAUDE_CONFIG_DIR:-$HOME/.claude}"
BIN="$HOME/.local/bin"

echo "▸ cc-stack → config: $CLAUDE_DIR"

# 1. CLI en el PATH
mkdir -p "$BIN"
ln -sf "$ROOT/bin/ccx" "$BIN/ccx"
ln -sf "$ROOT/bin/cx"  "$BIN/cx"
case ":$PATH:" in *":$BIN:"*) ;; *) echo "  ⚠ Añade a tu ~/.zshrc:  export PATH=\"\$HOME/.local/bin:\$PATH\"";; esac

# 2. Plugin (agentes + skills /stack y /models)
claude plugin marketplace add "$ROOT" >/dev/null 2>&1 || true
if claude plugin install cc-stack@paulo-local >/dev/null 2>&1; then
  echo "  ✔ plugin cc-stack@paulo-local instalado"
else
  echo "  ⚠ No pude instalar el plugin desde la CLI. Dentro de Claude Code ejecuta:"
  echo "      /plugin marketplace add $ROOT"
  echo "      /plugin install cc-stack@paulo-local"
fi

# 3. Política de delegación en el CLAUDE.md de usuario
mkdir -p "$CLAUDE_DIR"; touch "$CLAUDE_DIR/CLAUDE.md"
if ! grep -q "cc-stack:start" "$CLAUDE_DIR/CLAUDE.md"; then
  cp "$CLAUDE_DIR/CLAUDE.md" "$CLAUDE_DIR/CLAUDE.md.bak-cc-stack"
  printf '\n' >> "$CLAUDE_DIR/CLAUDE.md"; cat "$ROOT/templates/CLAUDE.snippet.md" >> "$CLAUDE_DIR/CLAUDE.md"
  echo "  ✔ reparto de modelos añadido a $CLAUDE_DIR/CLAUDE.md"
fi

# 4. Catálogo, core, tool search y modelos
"$ROOT/bin/ccx" init "$@"
echo
"$ROOT/bin/ccx" doctor
