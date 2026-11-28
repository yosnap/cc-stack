---
name: stack
description: Elegir qué MCPs y plugins carga este proyecto (perfiles de cc-stack). Usar cuando el usuario diga /stack, quiera activar o desactivar MCPs, herramientas o plugins en el proyecto, cargar una skill o plugin puntual, o reducir el consumo de contexto.
---
# /stack — perfiles de herramientas del proyecto

El CLI `ccx` (de este plugin) hace todo el trabajo. Si no está en el PATH, usa `${CLAUDE_PLUGIN_ROOT}/bin/ccx` o la ruta `bin/ccx` junto a la carpeta `skills/` de este plugin.

1. Ejecuta `ccx use --list`. Devuelve JSON con `current` (lo activo ahora) y `options` (perfiles, `mcp:<nombre>`, `plugin:<id>`).
2. Pregunta al usuario qué va a usar con AskUserQuestion (multiSelect). Prioriza los perfiles; ofrece los MCP y plugins sueltos solo si lo pide o si no hay perfil que encaje. Marca lo que ya está en `current`.
   - Si el usuario ya dijo qué quiere en su mensaje (p. ej. "/stack bloom + context7"), no preguntes: tradúcelo a elementos de `options`.
3. Ejecuta `ccx use <elementos…>` (o `ccx use --none` para dejar solo el core).
4. Dile en una línea qué quedó activo y que **reinicie Claude Code** para aplicarlo (`claude -c` retoma esta conversación). Los cambios de MCP no se aplican en caliente.

Para crear o editar perfiles: el archivo es `~/.config/cc-stack/profiles.json` con la forma
`{"profiles": {"<nombre>": {"description": "...", "mcp": ["NombreMCP"], "plugins": ["plugin@marketplace"]}}}`.
Los nombres de MCP deben existir en `~/.config/cc-stack/catalog.json` (no muestres su contenido: contiene credenciales).

## Conectores de claude.ai por proyecto
Los conectores (Gmail, Heygen, Zoom…) llegan de la cuenta, no de ficheros. Para apagarlos solo en este proyecto: `ccx connectors` (lista), `ccx connectors off <nombres…|--all> [--except=a,b]`, `ccx connectors on …`. Escribe `disabledMcpServers` en `~/.claude.json` (con copia `.bak-ccx-*`). No uses `disableClaudeAiConnectors` (es global e irreversible por proyecto). Avisa de que hay que cerrar Claude Code y reiniciarlo: una sesión abierta puede reescribir `~/.claude.json` al salir y deshacerlo.
