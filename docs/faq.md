# FAQ

**He cambiado de perfil y no veo los MCPs.**
Reinicia Claude Code (`claude -c` retoma la conversación). Los MCPs no se recargan en caliente.

**`/context` sigue mostrando muchos tokens de MCP.**
Ejecuta `ccx doctor`. Lo más habitual es tener `ANTHROPIC_BASE_URL` apuntando a un proxy o switcher, o tener `CLAUDE_CODE_DISABLE_EXPERIMENTAL_BETAS` activo. Revisa también los conectores de claude.ai con `/mcp`.

**`install.sh` no pudo instalar el plugin.**
Dentro de Claude Code: `/plugin marketplace add <ruta-del-repo>` y `/plugin install cc-stack@paulo-local`.

**¿Mis tokens de los MCPs acaban en git?**
No. El catálogo está en `~/.config/cc-stack` con permisos 600, y los MCPs de proyecto van en ámbito local, dentro de `~/.claude.json`. No se escribe nada en `.mcp.json`.

**¿Puedo compartir perfiles con mi equipo?**
`profiles.json` no lleva credenciales, así que puedes versionarlo. Cada persona necesita tener los mismos nombres de MCP en su catálogo.

**¿Por qué `cx` y no `cc`?**
Porque `cc` es el compilador de C del sistema. Taparlo rompería `node-gyp` y otras compilaciones.

**Quiero volver a como estaba.**
Ejecuta `./uninstall.sh`. Para hacerlo a mano, usa `ccx restore` y las copias `*.bak-cc-stack-<fecha>`.

**¿Funciona en Windows?**
El CLI es Node puro, pero `install.sh` y `cx` son bash. En Windows puedes usar WSL o Git Bash, o lanzar `node bin/ccx …` directamente.
