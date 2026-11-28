---
name: models
description: Ver o cambiar qué modelo usa cada rol (orquestador, coder, docs, quick), en global o solo para este proyecto, y fijar o liberar versiones concretas de modelo. Usar cuando el usuario diga /models o quiera cambiar de modelo, abaratar subagentes o actualizar tras salir modelos nuevos.
---
# /models — modelos por rol

Usa el CLI `ccx` (si no está en el PATH: `${CLAUDE_PLUGIN_ROOT}/bin/ccx`).

- Ver: `ccx models`
- Cambiar en este proyecto: `ccx models set coder=opus docs=sonnet`
- Cambiar en global: añade `--global`
- Fijar una versión concreta para un alias: `ccx models set pin.sonnet=<model-id> [--global]`; liberar (volver a "siempre el último"): `ccx models set pin.sonnet=`
- Volver a valores por defecto: `ccx models reset [--global]`
- Hacer que un subagente propio siga un rol: `ccx models link fullstack-developer coder`

Roles: `orchestrator` (sesión principal), `coder` (agente stack-coder), `docs` (stack-docs), `quick` (stack-quick).
Valores: `opus`, `sonnet`, `haiku`, `inherit` o un ID de modelo completo.

Pasos: muestra el estado actual, confirma el cambio si no estaba claro (global vs proyecto), ejecútalo y recuerda reiniciar Claude Code. Para conocer IDs de modelos nuevos, búscalos en la documentación oficial antes de fijarlos; no los inventes.
