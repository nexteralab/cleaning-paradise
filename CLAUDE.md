# Cleaning Paradise — web + CMS

Sitio público de Cleaning Paradise LLC (limpieza en WA) y su CMS en `/admin`.
Explicaciones al usuario en español; el copy del sitio va en inglés.

## Stack
- TanStack Start (React 19, TanStack Router file-based en `src/routes`) sobre Cloudflare Workers.
  Entry propio: `src/server.ts`. El README es del starter viejo de Next/OpenNext: ignorarlo.
- API: Hono (`src/server/api.ts`), montada en `/api`.
- DB: Cloudflare D1 (`cleaning-db`) con Drizzle (`src/server/db/`). Imágenes en R2 (`BUCKET`, prefijo `blog/`).
- Auth: Better Auth + plugin admin (`src/server/auth.ts`, roles en `src/admin/lib/permissions.ts`).
- Email: Resend (`src/lib/email/`).
- UI: Tailwind v4. Sitio con tokens propios (`src/styles.css`); CMS con shadcn new-york (`src/admin/admin.css`).
  Ver [DESIGN.md](DESIGN.md).

## Comandos
```
npm run dev              # http://localhost:3100 (puerto fijo)
npm run db -- --command "SELECT ..."      # D1 local   (db:prod = remoto)
npm run db:migrate                         # migraciones local (db:migrate:prod = remoto)
npm run cf-typegen       # regenerar tipos de bindings tras tocar wrangler.jsonc
npm run deploy           # lo corre el usuario, no Claude
CF_LOCAL=1 npm run dev # con el linter nuevo
```
Secretos locales en `.dev.vars` (`AUTH_SECRET`, `RESEND_API_KEY`, `APP_URL`, `ADMIN_TOKEN`).
En producción son Secrets del Worker; los `vars` públicos viven en `wrangler.jsonc`.

## Estructura
- `src/routes/_site/` páginas públicas · `src/routes/admin/` CMS (login, invite, `_authenticated/`).
- `src/features/` secciones del sitio por dominio (home, services, blog, locations, contact, site).
- `src/features/site/blocks/` + `src/lib/page-blocks/` bloques de página editables desde el CMS.
- `src/admin/` CMS: `features/` (content, leads, team, auth), `components/ui/` (shadcn).
- `src/server/` handlers de API (leads, team, content, admin-content, contact).
- `migrations/` SQL de D1.

## Usuarios del admin (local)
Login: http://localhost:3100/admin/login — **`admin@local.test` / `CP-aDu1CtW2DMx3`** (rol `admin`).
Tabla completa, roles y cómo crear/resetear usuarios: [docs/usuarios-locales.md](docs/usuarios-locales.md).
Las contraseñas no se pueden leer de la DB (solo hash); al crear un usuario, anotarlo ahí.
Son claves solo de la base local, nunca de producción.

## Convenciones
- Migraciones: un archivo numerado nuevo por cambio (`migrations/00NN_nombre.sql`), nunca editar ni acumular.
- Navegación con el router de TanStack (`useNavigate`, `<Link>`), no `window.location`.
- Preferir la API de una librería ya instalada sobre la nativa del browser o código propio.
- Claude cambia código y pasa los comandos; commits, deploys y migraciones remotas los corre el usuario.
