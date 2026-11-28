# Instalación

## Requisitos
- Claude Code instalado (`claude` en el PATH)
- Node ≥ 18
- macOS, Linux o Windows 10/11

## Instalar

```bash
npx github:yosnap/cc-stack install
```

`npx` ejecuta el paquete desde una caché temporal, así que `install` lo **copia a una carpeta estable** y todo apunta ahí (los comandos, el marketplace del plugin). Así no depende de la caché de npx ni exige permisos de administrador, a diferencia de `npm i -g`.

| Sistema | Carpeta estable | Comandos `ccx` y `cx` |
|---|---|---|
| macOS / Linux | `$XDG_DATA_HOME/cc-stack` o `~/.local/share/cc-stack` | enlaces en `~/.local/bin` |
| Windows | `%LOCALAPPDATA%\cc-stack` | `ccx.cmd` y `cx.cmd` en `%LOCALAPPDATA%\cc-stack\shims` |

Se pueden cambiar con `CCX_INSTALL_DIR` y `CCX_BIN_DIR`.

Pasos de `install`:

1. **Comandos.** Copia el paquete y crea los lanzadores. Si la carpeta de comandos no está en tu PATH, te dice cómo añadirla (en macOS/Linux, `export PATH="$HOME/.local/bin:$PATH"` en `~/.zshrc` o `~/.bashrc`; en Windows, un comando de PowerShell que modifica el PATH de usuario).
2. **Plugin.** Registra la carpeta estable como marketplace local (`paulo-local`) e instala `cc-stack@paulo-local`. Si tu versión de la CLI no lo permite, te muestra los comandos para hacerlo dentro de Claude Code:
   ```
   /plugin marketplace add <carpeta estable>
   /plugin install cc-stack@paulo-local
   ```
3. **Delegación.** Añade a tu `CLAUDE.md` de usuario un bloque, entre los marcadores `<!-- cc-stack:start -->` y `<!-- cc-stack:end -->`, que le dice al orquestador cuándo delegar en cada agente.
4. **`ccx init`.** Es interactivo:
   - copia tus MCPs de usuario al catálogo `~/.config/cc-stack/catalog.json` (permisos 600, porque contiene credenciales);
   - pregunta qué plugins son **core** (siempre activos). El resto queda apagado globalmente y se activa por proyecto;
   - pregunta qué MCPs mantener **globales**. El resto se retira del ámbito usuario, aunque sigue en el catálogo;
   - pone `ENABLE_TOOL_SEARCH=true` y `"model": "opus"` en `settings.json`.
5. **`ccx doctor`.** Diagnóstico final.

Antes de modificar un archivo, `install` guarda una copia de seguridad junto a él:

- `settings.json` y `~/.claude.json`: `<archivo>.bak-cc-stack-AAAA-MM-DD`, una por día.
- `CLAUDE.md`: `CLAUDE.md.bak-cc-stack`, que se sobrescribe en cada instalación.

### Sin preguntas (scripts)

```bash
npx github:yosnap/cc-stack install --core=ak@agentkit,security@agentkit --keep=Context7
```

`--keep` admite una lista separada por comas, que puede estar vacía. `--yes` no cambia el core ni mueve MCPs.

## Varias cuentas

- **Si tus cuentas comparten `~/.claude`** (cambias con `/login`), con instalar una vez basta.
- **Si cada cuenta tiene su propia carpeta** (`CLAUDE_CONFIG_DIR`, típico de los switchers de cuentas), instala en cada una:
  ```bash
  CLAUDE_CONFIG_DIR=~/.ccs/instances/empresa npx github:yosnap/cc-stack install
  ```

Los perfiles, el catálogo y los modelos globales viven en `~/.config/cc-stack` y se comparten entre todas las cuentas. Puedes cambiar esa carpeta con `CC_STACK_DIR`.

## Actualizar

```bash
npx github:yosnap/cc-stack#main install
```

Vuelve a copiar el paquete a la carpeta estable y reinstala el plugin. Es idempotente: no duplica el bloque de `CLAUDE.md`.

## Desinstalar

```bash
npx github:yosnap/cc-stack uninstall            # pregunta si devolver los MCPs al ámbito usuario
npx github:yosnap/cc-stack uninstall --restore  # sin preguntar, los devuelve
npx github:yosnap/cc-stack uninstall --no-restore
```

Opcionalmente devuelve los MCPs al ámbito usuario (`ccx restore`). Después desinstala el plugin, quita el bloque de `CLAUDE.md` (antes guarda `CLAUDE.md.bak-cc-stack-uninstall`), borra los lanzadores que creó cc-stack y la carpeta estable, pero solo si contiene el marcador `.cc-stack-install`. No borra `~/.config/cc-stack` ni las copias de seguridad.
