# Instalación

## Requisitos
- Claude Code instalado (`claude` en el PATH)
- Node ≥ 18
- macOS o Linux

## Instalar

```bash
git clone https://github.com/yosnap/cc-stack.git ~/Developer/cc-stack
cd ~/Developer/cc-stack
./install.sh
```

Pasos de `install.sh`:

1. **Comandos.** Enlaza `ccx` y `cx` en `~/.local/bin`. Si esa carpeta no está en tu PATH, añade a `~/.zshrc`:
   `export PATH="$HOME/.local/bin:$PATH"`
2. **Plugin.** Registra el repo como marketplace local (`paulo-local`) e instala `cc-stack@paulo-local`. Si tu versión de la CLI no lo permite, te muestra los comandos para hacerlo dentro de Claude Code:
   ```
   /plugin marketplace add ~/Developer/cc-stack
   /plugin install cc-stack@paulo-local
   ```
3. **Delegación.** Añade a tu `CLAUDE.md` de usuario un bloque, entre los marcadores `<!-- cc-stack:start -->` y `<!-- cc-stack:end -->`, que le dice al orquestador cuándo delegar en cada agente.
4. **`ccx init`.** Es interactivo:
   - copia tus MCPs de usuario al catálogo `~/.config/cc-stack/catalog.json` (permisos 600, porque contiene credenciales);
   - pregunta qué plugins son **core** (siempre activos). El resto queda apagado globalmente y se activa por proyecto;
   - pregunta qué MCPs mantener **globales**. El resto se retira del ámbito usuario, aunque sigue en el catálogo;
   - pone `ENABLE_TOOL_SEARCH=true` y `"model": "opus"` en `settings.json`.
5. **`ccx doctor`.** Diagnóstico final.

Antes de tocar `~/.claude.json`, `settings.json`, `CLAUDE.md` o tus agentes se guarda una copia `*.bak-cc-stack-<fecha>`.

### Sin preguntas (scripts)

```bash
./install.sh --core=ak@agentkit,security@agentkit --keep=Context7
```

`--keep` admite una lista separada por comas, que puede estar vacía. `--yes` no cambia el core ni mueve MCPs.

## Varias cuentas

- **Si tus cuentas comparten `~/.claude`** (cambias con `/login`), con instalar una vez basta.
- **Si cada cuenta tiene su propia carpeta** (`CLAUDE_CONFIG_DIR`, típico de los switchers de cuentas), instala en cada una:
  ```bash
  CLAUDE_CONFIG_DIR=~/.ccs/instances/empresa ./install.sh
  ```

Los perfiles, el catálogo y los modelos globales viven en `~/.config/cc-stack` y se comparten entre todas las cuentas. Puedes cambiar esa carpeta con `CC_STACK_DIR`.

## Actualizar

```bash
cd ~/Developer/cc-stack && git pull
```

Los comandos son enlaces simbólicos al repo, así que se actualizan solos. Si cambian los agentes o las skills, reinstala el plugin con `/plugin`.

## Desinstalar

```bash
./uninstall.sh
```

Opcionalmente devuelve los MCPs al ámbito usuario (`ccx restore`). Después desinstala el plugin, quita el bloque de `CLAUDE.md` y borra los enlaces de los comandos. No borra `~/.config/cc-stack` ni las copias de seguridad.
