# FAQ

**He cambiado de perfil y no veo los MCPs.**
Reinicia Claude Code (`claude -c` retoma la conversación). Los MCPs no se recargan en caliente.

**`/context` sigue mostrando muchos tokens de MCP.**
Ejecuta `ccx doctor`. Lo más habitual es tener `ANTHROPIC_BASE_URL` apuntando a un proxy o switcher, o tener `CLAUDE_CODE_DISABLE_EXPERIMENTAL_BETAS` activo. Revisa también los conectores de claude.ai con `/mcp`.

**La instalación no pudo instalar el plugin.**
Dentro de Claude Code: `/plugin marketplace add <carpeta estable>` (la ruta que imprime `npx github:yosnap/cc-stack install`) y `/plugin install cc-stack@paulo-local`.

**¿Mis tokens de los MCPs acaban en git?**
No. El catálogo está en `~/.config/cc-stack` con permisos 600, y los MCPs de proyecto van en ámbito local, dentro de `~/.claude.json`. No se escribe nada en `.mcp.json`.

**¿Puedo compartir perfiles con mi equipo?**
`profiles.json` no lleva credenciales, así que puedes versionarlo. Cada persona necesita tener los mismos nombres de MCP en su catálogo.

**¿Por qué `cx` y no `cc`?**
Porque `cc` es el compilador de C del sistema. Taparlo rompería `node-gyp` y otras compilaciones.

**Quiero volver a como estaba.**
Ejecuta `npx github:yosnap/cc-stack uninstall`. Para hacerlo a mano, usa `ccx restore` y las copias de seguridad (`*.bak-cc-stack-AAAA-MM-DD`, `CLAUDE.md.bak-cc-stack` y `~/.claude.json.bak-ccx-*`; ver [instalación](instalacion.md)).

**¿Funciona en Windows?**
Sí. Todo es Node: `npx github:yosnap/cc-stack install` crea `ccx.cmd` y `cx.cmd` en `%LOCALAPPDATA%\cc-stack\shims` (añádela al PATH con el comando que te muestra). Si `claude` es un `.cmd` de npm, cc-stack lo ejecuta mediante `cmd.exe` escapando los argumentos. Está probado con tests y en el CI con `windows-latest`, pero no con un Windows real; si algo falla, abre una incidencia. Las claves de proyecto de `~/.claude.json` se buscan sin distinguir `\`/`/`, mayúsculas de unidad ni NFC; si no existe, se crea con `/` (formato no verificado).
