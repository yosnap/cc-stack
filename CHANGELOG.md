# Changelog

## 0.1.0 — 2026-11-28
- `ccx init`: catálogo privado de MCPs, plugins core, `ENABLE_TOOL_SEARCH=true`, orquestador en Opus, opción de sacar MCPs del ámbito usuario.
- `ccx use`: perfiles por proyecto (MCPs en ámbito local, plugins en `settings.local.json`), modo interactivo y `--list` para la skill.
- `ccx models`: roles orchestrator/coder/docs/quick, global y por proyecto, pins de versión por alias, `link` para subagentes propios.
- `ccx doctor`, `status`, `restore`, `version`; lanzador `cx`.
- Plugin: agentes `stack-coder` (Sonnet), `stack-docs` y `stack-quick` (Haiku); skills `/cc-stack:stack` y `/cc-stack:models`.
- `install.sh` / `uninstall.sh` con soporte de `CLAUDE_CONFIG_DIR` para varias cuentas.
