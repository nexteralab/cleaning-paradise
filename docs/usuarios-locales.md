# Usuarios del admin

Usuarios que existen hoy en la base **local** de desarrollo (`.wrangler/state`).
Roles (ver `src/admin/lib/permissions.ts`):
- `admin`: Nexteralab. Todo, incluido el SEO técnico (JSON-LD, noindex, redirects).
- `owner`: el dueño. Leads, contenido, publicar y su equipo (no puede tocar admins).
- `editor`: personal del cliente. Leads y borradores; no publica. Las contraseñas de los usuarios
anteriores no se pueden recuperar (en la base solo hay hash); para entrar en local usar
`admin@local.test`. Son claves de la base local, nunca de producción.

| Email | Nombre | Clave | Para qué | Creado (UTC) | Último login (UTC) |
| --- | --- | --- | --- | --- | --- |
| nexteralab@gmail.com | Nextera Lab | (no recuperable) | Cuenta del equipo | 2026-08-06 | 2026-08-06 |
| dev@local.test | Dev Local | (no recuperable) | Pruebas | 2026-09-14 | 2026-09-14 |
| test@local.test | Test Renamed | (no recuperable) | Pruebas | 2026-09-21 | 2026-09-21 |
| juan@local.test | Juan Local | (no recuperable) | Pruebas | 2026-09-26 | 2026-09-26 |
| admin@local.test | Admin Local | `CP-aDu1CtW2DMx3` | Admin principal en local | 2026-10-10 | — |
| owner@local.test | Owner Prueba | `Owner-local-2026` | Probar el rol owner (dueño) | 2026-11-29 | 2026-11-29 |
| editor@local.test | Editor Prueba | `Editor-local-2026` | Probar el rol editor (invitado desde /admin/team) | 2026-11-29 | 2026-11-29 |

Producción: pendiente de listar (`npm run db:prod -- --command "SELECT email, name, role FROM user"`).

Al crear o borrar un usuario, actualizar esta tabla.

---

Referencia rápida:

- Login: http://localhost:3100/admin/login
- Miembros nuevos: un admin los invita desde **/admin/team**. Les llega un link de un solo
  uso (48 h) para fijar su contraseña; el mismo link se muestra en pantalla por si el
  email falla. "Reset password" en el menú del miembro genera otro link y cierra sus sesiones.
- Primer admin de una base vacía (una sola vez, con el dev server corriendo):
  `curl -X POST http://localhost:3100/api/setup -H 'authorization: Bearer dev-admin-token' -H 'content-type: application/json' -d '{"name":"Admin","email":"admin@local.test","password":"…12+ caracteres…"}'`
  En producción, lo mismo contra el dominio con el secret `ADMIN_TOKEN` (solo si no hay usuarios).
- Listar: `npm run db -- --command "SELECT email, name, role FROM user"` (`db:prod` para producción).
- Accesos: /admin/team → pestaña Access log (una fila por inicio de sesión).
