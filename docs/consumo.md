# Consumo y contexto

## Por qué se gasta tanto

En cada turno, Claude Code envía todo el contexto: el system prompt, las definiciones de herramientas, `CLAUDE.md`, la lista de skills y la conversación. Casi todo sale de la caché, que es más barata, pero se paga en **cada turno de cada sesión**.

```
coste ≈ (parte fija + conversación) × turnos × sesiones
```

- **Parte fija.** Las definiciones de los MCPs pueden ocupar decenas de miles de tokens por petición. Esto es lo que ataca cc-stack.
- **Conversación.** Crece hasta que se compacta, y cada compactación vuelve a cachear todo el contexto.
- **Turnos y sesiones.** Las sesiones que siguen activas muchas horas o días, y las muchas sesiones en paralelo, multiplican todo lo anterior.

## ¿200k o 1M de contexto?

**Para gastar menos, 200k es mejor.** Cada turno relee todo el contexto, así que una ventana más pequeña limita cuánto pagas por turno. La ventana de 1M tiene sentido cuando de verdad necesitas tener a la vez muchísimo código o documentación.

Lo que sí es un problema con 200k es que la parte fija sea grande. Si los MCPs ocupan unos 90k, te quedan unos 110k para trabajar, compactas muy a menudo y pagas cada compactación.

## Tool search

Con `ENABLE_TOOL_SEARCH=true`, Claude Code deja de enviar las definiciones de todas las herramientas en cada turno: las busca y carga cuando las necesita. `ccx init` lo activa.

| Valor | Comportamiento |
|---|---|
| `auto` (defecto) | Solo se activa cuando las herramientas superan un umbral del contexto |
| `auto:N` | Umbral personalizado (N %) |
| `true` | Siempre activo (recomendado si tienes muchos MCPs) |
| `false` | Desactivado: todas las definiciones entran en cada turno |

**Cosas que lo apagan aunque lo pidas** (`ccx doctor` las detecta):
- `ANTHROPIC_BASE_URL` apuntando a un proxy (LiteLLM, gateways, switchers de cuentas). Por defecto se desactiva porque muchos proxies no reenvían los bloques `tool_reference`. Puedes forzarlo con `true`, pero comprueba que tu proxy lo soporta.
- `CLAUDE_CODE_DISABLE_EXPERIMENTAL_BETAS`.

Compruébalo dentro de Claude Code con `/context`: el bloque de herramientas MCP debería quedarse en pocos miles de tokens.

## Skills

Hasta que se usan, las skills solo cargan su nombre y su descripción, así que cada una cuesta poco. Lo que pesa son los **plugins** completos, porque traen agentes, comandos, hooks y a veces sus propios MCPs. Por eso cc-stack activa y desactiva plugins, no skills sueltas.

## Conectores de claude.ai

Los conectores que tienes en claude.ai (Gmail, Drive, ClickUp, etc.) también pueden aparecer en Claude Code. Revísalos con `/mcp` y desactiva los que no uses en local.

## Hábitos con más impacto

1. **`/clear` al cambiar de tarea.** No arrastres una conversación de 3 días.
2. **Menos sesiones en paralelo.** Cada una paga su parte fija.
3. **Delegar en subagentes baratos.** La exploración y la escritura mecánica en Haiku o Sonnet no inflan el contexto del orquestador.
4. **`ccx doctor` de vez en cuando**, sobre todo después de instalar MCPs nuevos.
