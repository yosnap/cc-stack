#!/usr/bin/env sh
# Envoltorio: la desinstalación real está en `ccx uninstall` (Node). Funciona igual con `npx cc-stack uninstall`.
exec node "$(dirname "$0")/bin/ccx" uninstall "$@"
