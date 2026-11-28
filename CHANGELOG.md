# Changelog

## 0.2.0 — 2026-11-28
- Instalación con `npx cc-stack install` (o `npx github:yosnap/cc-stack install`) y `npx cc-stack uninstall`, en macOS, Linux y Windows. Copia el paquete a una carpeta estable y crea `ccx` y `cx` ahí.
- Nuevos subcomandos `ccx install` y `ccx uninstall`; `install.sh` y `uninstall.sh` pasan a ser envoltorios.
- `cx` reescrito en Node.
- Windows: `claude` instalado como `.cmd` se ejecuta vía `cmd.exe` con escape de argumentos (sin inyección de comandos); se prefiere `claude.exe`.
- Claves de proyecto de `~/.claude.json` tolerantes a separadores, mayúsculas de unidad en Windows y NFC.
- El código común se separa en `bin/lib/` (util, platform, install).
- Tests de install/uninstall en HOME temporal y de claves estilo Windows; `windows-latest` en el CI.

## 0.1.0 — 2026-11-28
- `ccx init`: catálogo privado de MCPs, plugins core, `ENABLE_TOOL_SEARCH=true`, orquestador en Opus, opción de sacar MCPs del ámbito usuario.
- `ccx use`: perfiles por proyecto (MCPs en ámbito local, plugins en `settings.local.json`), modo interactivo y `--list` para la skill.
- `ccx models`: roles orchestrator/coder/docs/quick, global y por proyecto, pins de versión por alias, `link` para subagentes propios.
- `ccx doctor`, `status`, `restore`, `version`; lanzador `cx`.
- Plugin: agentes `stack-coder` (Sonnet), `stack-docs` y `stack-quick` (Haiku); skills `/cc-stack:stack` y `/cc-stack:models`.
- `install.sh` / `uninstall.sh` con soporte de `CLAUDE_CONFIG_DIR` para varias cuentas.
