# Política de seguridad

## Versiones con soporte

cc-stack es un proyecto pequeño. Solo se da soporte de seguridad a la última versión publicada (actualmente la serie **0.2.x**) y a la rama `main`.

## Cómo reportar una vulnerabilidad

**No abras una incidencia pública.** Usa el reporte privado de GitHub:

https://github.com/yosnap/cc-stack/security/advisories/new

Incluye, si puedes:

- La versión afectada (`ccx version`) y el sistema operativo.
- Los pasos para reproducirlo y el impacto que tiene.
- Un ejemplo mínimo, sin credenciales reales.

Plazos orientativos, sin garantía contractual: acusar recibo en unos 7 días y, si el problema se confirma, publicar una corrección y un aviso en el siguiente lanzamiento.

## Modelo de amenazas

Esto es lo que cc-stack escribe o expone, y lo que protege:

- **`~/.config/cc-stack/catalog.json`** contiene las definiciones de tus MCPs, y con ellas posiblemente credenciales. Se crea con permisos `600` en macOS y Linux. En Windows `chmod` no aplica y la protección depende de la ACL de tu perfil de usuario. El repositorio lo ignora en `.gitignore`; nunca lo subas a git ni lo compartas.
- **`~/.claude.json`** puede contener tokens. cc-stack añade MCPs con la CLI oficial (`claude mcp …`) y solo edita la clave `disabledMcpServers` de cada proyecto. Antes guarda una copia `.bak-ccx-*` y escribe en un archivo temporal que luego renombra.
- **Instalación.** `npx cc-stack install` copia el paquete a una carpeta estable (`~/.local/share/cc-stack` o `%LOCALAPPDATA%\cc-stack`) y guarda copias de seguridad antes de tocar `settings.json`, `~/.claude.json` o `CLAUDE.md`. `uninstall` solo borra la carpeta estable si contiene el marcador `.cc-stack-install`, así que no borra nada que no creó.
- **Windows.** Los `claude.cmd` se ejecutan mediante `cmd.exe` con los argumentos escapados. El escape rechaza saltos de línea y bytes nulos. Los tests lo cubren, pero el comportamiento no se ha verificado en un Windows real.

### Fuera del alcance

- Los propios MCPs, sus servidores y lo que hacen con tus credenciales.
- Claude Code y la cuenta de Claude.
- Un usuario con acceso de escritura a tu equipo o a tu carpeta de configuración.

### Confianza en el paquete

`npx` descarga y ejecuta código de npm o de GitHub. Instala desde el repositorio oficial (`npx github:yosnap/cc-stack`) y revisa la versión antes de usarla en equipos de trabajo.
