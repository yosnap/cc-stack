#!/usr/bin/env sh
# Envoltorio: la instalación real está en `ccx install` (Node). Funciona igual con `npx cc-stack install`.
exec node "$(dirname "$0")/bin/ccx" install "$@"
