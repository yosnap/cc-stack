<p align="center">
  <img src="https://raw.githubusercontent.com/yosnap/cc-stack/main/.github/assets/banner.svg" alt="cc-stack: gasta menos en Claude Code cargando en cada proyecto solo sus herramientas y usando el modelo adecuado para cada tarea" width="100%">
</p>

<p align="center">
  <a href="https://github.com/yosnap/cc-stack/actions/workflows/test.yml"><img src="https://github.com/yosnap/cc-stack/actions/workflows/test.yml/badge.svg" alt="Tests"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licencia-MIT-2DD4BF" alt="Licencia MIT"></a>
  <img src="https://img.shields.io/badge/node-%E2%89%A5%2018-334155" alt="Node 18 o superior">
  <img src="https://img.shields.io/badge/macOS%20%C2%B7%20Linux%20%C2%B7%20Windows-334155" alt="macOS, Linux y Windows">
  <img src="https://img.shields.io/badge/dependencias-0-334155" alt="Sin dependencias">
</p>

# cc-stack

**Gasta menos en Claude Code** cargando en cada proyecto solo las herramientas que usa, y con el modelo adecuado para cada tipo de tarea.

```
Opus  → orquesta: planifica, decide, revisa
Sonnet → programa (agente stack-coder)
Haiku  → documenta (stack-docs) y hace tareas mecánicas (stack-quick)
```

- **Perfiles por proyecto.** Cada proyecto carga solo los MCPs y plugins que necesita. El resto no ocupa contexto.
- **Core global.** Los plugins que usas siempre (planificación, tests, seguridad, branching…) siguen activos en todos los proyectos.
- **Modelos por rol**, configurables en global o por proyecto. Si sale un modelo nuevo no tienes que tocar nada, y si quieres quedarte en una versión concreta la fijas.
- **Varias cuentas.** Sirve igual para todas tus cuentas de Claude Code, incluidas las que usan `CLAUDE_CONFIG_DIR`.
- **Sin dependencias.** Solo Node ≥ 18.

## Instalación rápida

```bash
npx cc-stack install
# mientras no esté publicado en npm:
npx github:yosnap/cc-stack install
```

Compatible con macOS, Linux y Windows (PowerShell, cmd o Git Bash). Windows solo está cubierto por los tests y el CI; no se ha probado en un equipo Windows real. Desinstalar: `npx cc-stack uninstall`.

Antes de modificar cualquier archivo guarda una copia de seguridad. Tienes los detalles en [docs/instalacion.md](docs/instalacion.md).

## Uso en 30 segundos

```bash
cd mi-proyecto
cx                        # primera vez en el proyecto: «¿qué vas a usar?»; después arranca claude
ccx use bloom pm          # cambiar perfiles
ccx models set coder=opus # este proyecto programa con Opus
ccx doctor                # ¿por qué estoy gastando tanto?
```

Dentro de Claude Code: `/cc-stack:stack` y `/cc-stack:models`.

## Comandos

| Comando | Qué hace |
|---|---|
| `ccx init [--core=a,b] [--keep=MCP,…]` | Crea el catálogo de MCPs y plugins, define el core, activa tool search y fija los modelos globales |
| `ccx use [perfil\|mcp:X\|plugin:Y …]` | Elige qué carga el proyecto actual (interactivo si no pasas nada) |
| `ccx use --list` / `--none` | Muestra las opciones en JSON / deja el proyecto solo con el core |
| `ccx connectors [--refresh]` | Lista los conectores de claude.ai y cuáles están apagados en este proyecto |
| `ccx connectors off\|on <nombres…\|--all> [--except=a,b]` | Apaga/enciende conectores solo en el proyecto actual (toggle de `/mcp`: `disabledMcpServers` en `~/.claude.json`, con copia `.bak-ccx-*` y escritura atómica). No toca ajustes globales. Cierra Claude Code antes de aplicar y reinícialo después: una sesión abierta puede reescribir `~/.claude.json` al salir |
| `ccx models [show]` | Muestra la tabla de modelos por rol (global y proyecto) |
| `ccx models set k=v … [--global]` | Cambia roles (`coder=opus`) o fija versiones (`pin.sonnet=<id>`) |
| `ccx models reset [--global]` | Vuelve a los valores por defecto |
| `ccx models link <agente> <rol>` · `unlink <agente>` | Hace que un subagente tuyo siga un rol, o deja de seguirlo |
| `ccx status` · `ccx doctor` | Estado del proyecto · diagnóstico de consumo |
| `ccx restore [MCP …]` | Devuelve MCPs al ámbito usuario (deshacer) |
| `cx [args]` | Lanza `claude` con el perfil del proyecto |
| `ccx version` · `ccx install` · `ccx uninstall` | Versión · instala o desinstala cc-stack (es lo que ejecuta `npx cc-stack …`) |

## Documentación

- [Instalación, varias cuentas y desinstalación](docs/instalacion.md)
- [Uso: perfiles, core y skills](docs/uso.md)
- [Modelos por rol y actualizaciones](docs/modelos.md)
- [Consumo y contexto: por qué funciona](docs/consumo.md)
- [Arquitectura: qué archivos toca](docs/arquitectura.md)
- [FAQ y problemas comunes](docs/faq.md)

## Contribuir y seguridad

- [Cómo contribuir](CONTRIBUTING.md)
- [Código de conducta](CODE_OF_CONDUCT.md)
- [Política de seguridad y reporte de vulnerabilidades](SECURITY.md)
- [Licencia MIT](LICENSE)

## Desarrollo

```bash
npm test     # tests con HOME temporal y un `claude` simulado (sin dependencias)
```

MIT · Paulo · [iServisat](https://sn4p.dev)
