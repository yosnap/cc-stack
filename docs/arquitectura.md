# Arquitectura

```
cc-stack/
├── .claude-plugin/
│   ├── plugin.json          # manifiesto del plugin
│   └── marketplace.json     # marketplace local "paulo-local"
├── agents/                  # stack-coder (sonnet), stack-docs, stack-quick (haiku)
├── skills/
│   ├── stack/SKILL.md       # /cc-stack:stack → ccx use
│   └── models/SKILL.md      # /cc-stack:models → ccx models
├── bin/
│   ├── ccx                  # CLI (Node, sin dependencias)
│   ├── cx                   # lanzador → ccx launch (Node)
│   └── lib/                 # util, platform (Windows/rutas/claves), install
├── templates/CLAUDE.snippet.md
├── examples/profiles.json
├── install.sh · uninstall.sh  # envoltorios de `ccx install` / `ccx uninstall`
└── test/                    # test de humo con claude simulado
```

## Archivos que lee y escribe

| Archivo | Lee | Escribe | Para qué |
|---|---|---|---|
| `~/.config/cc-stack/catalog.json` | ✔ | ✔ | MCPs (con credenciales, 600) y plugins conocidos; lista core |
| `~/.config/cc-stack/profiles.json` | ✔ | solo lo crea | Tus perfiles |
| `~/.config/cc-stack/models.json` | ✔ | ✔ | Roles, pins y links globales |
| `~/.config/cc-stack/connectors.json` | ✔ | ✔ | Nombres de los conectores de claude.ai (caché de `ccx connectors --refresh`) |
| `~/.claude.json` | ✔ | vía `claude mcp …`; `disabledMcpServers` directamente | MCPs de usuario y locales por proyecto; conectores apagados por proyecto |
| `~/.claude/settings.json` | ✔ | ✔ | `model`, `env` (tool search, pins), `enabledPlugins` |
| `~/.claude/agents/*.md` | ✔ | overrides generados, `link` | Modelo de los agentes |
| `~/.claude/CLAUDE.md` | | `ccx install` | Bloque de delegación |
| `<proyecto>/.claude/cc-stack.json` | ✔ | ✔ | Estado del proyecto: perfiles, MCPs, plugins, overrides de modelos |
| `<proyecto>/.claude/settings.local.json` | ✔ | ✔ | Plugins del proyecto, `model` y `env` del proyecto |
| `<proyecto>/.claude/agents/stack-*.md` | ✔ | ✔ | Overrides de modelo por proyecto |

Respeta `CLAUDE_CONFIG_DIR` en lugar de `~/.claude`. El catálogo se puede mover con `CC_STACK_DIR`.

## Decisiones

- **Los MCPs de proyecto van en ámbito local** (`claude mcp add-json -s local`) y no en `.mcp.json`. Así son privados, no acaban en git y no hace falta aprobarlos.
- **Se usa la CLI oficial (`claude mcp …`)** para añadir MCPs a `~/.claude.json`, en lugar de editarlo a mano, porque Claude Code reescribe ese archivo mientras está abierto.
- **Los conectores de claude.ai se apagan con `disabledMcpServers`.** La CLI no ofrece esa operación, así que `ccx connectors` edita solo esa clave: guarda una copia `~/.claude.json.bak-ccx-AAAAMMDD-HHMMSS` y escribe en un archivo temporal que luego renombra. Por eso pide cerrar Claude Code antes de aplicar.
- **Los plugins se apagan globalmente y se encienden por proyecto** con `enabledPlugins`. Los settings locales tienen prioridad sobre los de usuario.
- **Plugin y no mod.** Los mods personalizan la app de Claude (escritorio y web). Este problema está en Claude Code (la CLI), donde los plugins son el mecanismo nativo.
- **Lanzador y skill a la vez.** Los cambios de MCP necesitan reiniciar la sesión, así que lo cómodo es decidirlo antes de arrancar (`cx`). La skill cubre el caso de cambiar de idea a mitad de sesión.
