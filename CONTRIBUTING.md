# Cómo contribuir a cc-stack

Gracias por tu interés. cc-stack es una CLI pequeña: Node ≥ 18, sin dependencias de npm. Mantenerla así es una decisión deliberada.

## Antes de empezar

- Abre una incidencia antes de un cambio grande (nuevo comando, cambio de formato de archivo, nueva plataforma) para acordar el enfoque.
- Para errores pequeños, ve directo a una PR.
- No añadas dependencias sin acordarlo antes en una incidencia.

## Preparar el entorno

```bash
git clone https://github.com/yosnap/cc-stack.git
cd cc-stack
node bin/ccx help        # la CLI se ejecuta directamente desde el repositorio
npm test                 # equivale a: node test/run.mjs
```

No hace falta `npm install`: el proyecto no tiene dependencias. No uses pnpm ni otros gestores.

## Tests

`test/run.mjs` ejecuta la CLI con un `HOME` temporal, un `claude` simulado (`test/fake-claude.cjs`, apuntado con `CCX_CLAUDE_BIN`) y las variables `CLAUDE_CONFIG_DIR`, `XDG_DATA_HOME`, `LOCALAPPDATA`, `CCX_INSTALL_DIR` y `CCX_BIN_DIR` vacías o redirigidas. Así no toca tu `~/.claude` ni tu catálogo real.

Si quieres comprobar un entorno limpio con Node 22:

```bash
docker run --rm -v "$PWD":/src:ro node:22-slim sh -c 'cp -r /src /w && cd /w && node test/run.mjs'
```

El CI ejecuta los tests en `ubuntu-latest`, `macos-latest` y `windows-latest`, con Node 18 y 22. Si cambias rutas, escape de argumentos o claves de proyecto (`bin/lib/platform.mjs`), los tests de Windows deben pasar, pero eso no sustituye a probar en un Windows real.

Antes de abrir una PR, ejecuta los tests en local.

## Estilo de código

- ES modules (`.mjs`) para la lógica compartida; `bin/ccx` y `bin/cx` son scripts ejecutables.
- Ningún archivo debe pasar de 1000 líneas. Si crece, divídelo en `bin/lib/` por responsabilidad.
- Para escribir JSON usa `writeJSON` de `bin/lib/util.mjs`: hace la copia de seguridad y aplica permisos `600` a los archivos con credenciales. Cualquier escritura nueva debe guardar una copia antes de modificar un archivo del usuario.
- Los comentarios y los mensajes que ve el usuario van en español.

## Mensajes de commit

Usa [Conventional Commits](https://www.conventionalcommits.org/) y escribe la descripción en español, por ejemplo:

```
feat(connectors): apagar conectores de claude.ai por proyecto
fix(platform): escapar los argumentos de claude.cmd en Windows
docs: corregir el nombre de las copias de seguridad
```

Tipos habituales: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`.

## Documentación

Si cambias un comando, una opción, un archivo que cc-stack lee o escribe, o el comportamiento de la instalación, actualiza el documento correspondiente de `docs/` y, si es visible para el usuario, `CHANGELOG.md`. Los archivos que documenta `docs/arquitectura.md` deben coincidir con el código.

## Pull requests

1. Crea una rama desde `main` (por ejemplo `fix/connectors-backup`).
2. Haz commits pequeños y con sentido por sí solos.
3. Ejecuta `npm test` y confirma que pasa.
4. Abre la PR contra `main` describiendo qué cambia, por qué y cómo lo has comprobado. Indica si has probado en macOS, Linux o Windows.

## Reportar errores

Incluye:

- Versión de cc-stack (`ccx version`) y de Node (`node -v`).
- Sistema operativo y terminal (PowerShell, cmd, bash, zsh…).
- Los pasos para reproducir el problema y lo que esperabas.
- La salida de `ccx doctor`, revisando antes que no aparezcan tokens ni credenciales.

**No pegues nunca el contenido de `~/.config/cc-stack/catalog.json` ni de `~/.claude.json`.** Contienen credenciales.

Para vulnerabilidades, no abras una incidencia pública: sigue [SECURITY.md](SECURITY.md).

## Conducta

Participa con respeto. Se aplica el [Código de conducta](CODE_OF_CONDUCT.md).
