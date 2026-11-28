# Uso

## Las tres capas

| Capa | Qué contiene | Dónde vive | Cómo se cambia |
|---|---|---|---|
| **Core** | Plugins y MCPs que usas en todos los proyectos | `~/.claude/settings.json`, ámbito usuario | `ccx init` |
| **Proyecto** | MCPs y plugins del proyecto | MCPs en ámbito local, `.claude/settings.local.json` | `ccx use` · `/cc-stack:stack` |
| **Puntual** | Algo que necesitas solo hoy | Igual que la capa de proyecto | `ccx use <perfil> plugin:X` o `/plugin` |

## Perfiles

Viven en `~/.config/cc-stack/profiles.json` (tienes un ejemplo en [`examples/profiles.json`](../examples/profiles.json)):

```json
{
  "profiles": {
    "bloom": { "description": "Gestor Bloom", "mcp": ["Bloom_Marbella"], "plugins": [] },
    "media": { "description": "Vídeo y voz", "mcp": ["ElevenLabs", "Heygen"], "plugins": ["video@algo"] }
  }
}
```

- `mcp`: nombres tal como aparecen en el catálogo. Para verlos: `ccx use --list`.
- `plugins`: IDs con el formato `nombre@marketplace`, tal como aparecen en `enabledPlugins`.

## Elegir qué carga un proyecto

```bash
cd mi-proyecto
ccx use                       # interactivo: números o nombres; Enter mantiene lo actual
ccx use bloom pm              # varios perfiles
ccx use web mcp:ClickUp       # perfil + MCP suelto
ccx use bloom plugin:seo@ak   # perfil + plugin puntual
ccx use --none                # solo el core
ccx status                    # qué hay activo
```

Si un MCP ya es global, no se duplica en el proyecto.

**Los cambios se aplican al reiniciar Claude Code.** Con `claude -c` retomas la conversación.

## `cx`, el lanzador

`cx` sustituye a `claude`. Si el proyecto todavía no tiene estado de cc-stack y la terminal es interactiva, te pregunta qué vas a usar. Después lanza `claude` con los argumentos que le pases (`cx -c`, `cx -p "…"`).

## Conectores de claude.ai

`ccx connectors` lista los conectores de claude.ai y apaga o enciende los que no quieres en este proyecto:

```bash
ccx connectors                        # lista y estado en este proyecto
ccx connectors off Gmail Zoom         # apaga por nombre
ccx connectors off --all --except=Gmail
ccx connectors on --all
ccx connectors --refresh              # vuelve a leer la lista de conectores
```

Cierra Claude Code antes de aplicar el cambio y reinícialo después. Solo afecta a este proyecto y no toca los ajustes globales.

## Skills dentro de Claude Code

- **`/cc-stack:stack`**: te pregunta qué vas a usar con opciones y ejecuta `ccx use`. También acepta texto libre, por ejemplo `/cc-stack:stack bloom + context7`.
- **`/cc-stack:models`**: muestra o cambia los modelos por rol.

## Agentes

| Agente | Rol | Modelo por defecto | Para qué |
|---|---|---|---|
| `stack-coder` | coder | sonnet | Implementar features, fixes, refactors y tests |
| `stack-docs` | docs | haiku | README, JSDoc, CHANGELOG, commits, PRs |
| `stack-quick` | quick | haiku | Búsquedas, logs, comandos, cambios mecánicos |

El bloque de `CLAUDE.md` le dice al orquestador cuándo usar cada uno. Si tienes subagentes propios (`fullstack-developer`, `code-reviewer`…), puedes atarlos a un rol: `ccx models link fullstack-developer coder`.
