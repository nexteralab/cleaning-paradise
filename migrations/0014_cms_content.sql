-- CMS v2, etapa B: contenido del sitio editable desde /admin. Ver src/server/content.ts.
-- Fechas en TEXT ISO-8601 UTC, como el resto de tablas de la app.

-- SEO por URL pública. Una fila solo si alguien editó esa página: sin fila (o con un
-- campo vacío) la página usa el título/descripción que tiene en el código.
CREATE TABLE pages (
	path TEXT PRIMARY KEY,               -- "/", "/contact", "/locations/seattle"…
	seo_title TEXT NOT NULL DEFAULT '',
	seo_description TEXT NOT NULL DEFAULT '',
	og_image TEXT NOT NULL DEFAULT '',
	noindex INTEGER NOT NULL DEFAULT 0,
	json_ld TEXT NOT NULL DEFAULT '[]',  -- JSON-LD extra (array), solo rol admin
	updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	updated_by TEXT
);

-- Redirects editables. Los del WordPress viejo siguen en public/_redirects (los aplica
-- Cloudflare antes del Worker); estos los aplica src/server.ts.
CREATE TABLE redirects (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	from_path TEXT NOT NULL UNIQUE,
	to_path TEXT NOT NULL,
	status INTEGER NOT NULL DEFAULT 301,
	note TEXT NOT NULL DEFAULT '',       -- 'Slug changed' en los automáticos
	created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	updated_by TEXT
);

-- Imágenes subidas desde el CMS. Viven en R2 (BUCKET) bajo blog/<name> y se sirven
-- optimizadas por /blog-img/<name>.
CREATE TABLE media (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	key TEXT NOT NULL UNIQUE,
	alt TEXT NOT NULL DEFAULT '',
	content_type TEXT NOT NULL,
	size INTEGER NOT NULL DEFAULT 0,
	width INTEGER,
	height INTEGER,
	created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	created_by TEXT
);

-- Las portadas que ya existen entran a la librería (sin peso ni medidas: no se conocen).
INSERT OR IGNORE INTO media (key, alt, content_type, created_at, created_by)
SELECT 'blog/' || substr(cover_url, 11), title,
	CASE
		WHEN cover_url LIKE '%.webp' THEN 'image/webp'
		WHEN cover_url LIKE '%.png' THEN 'image/png'
		WHEN cover_url LIKE '%.gif' THEN 'image/gif'
		ELSE 'image/jpeg'
	END,
	created_at, 'import'
FROM posts WHERE cover_url LIKE '/blog-img/%';

-- Historial de cambios: cada escritura del CMS guarda la fila completa después del
-- cambio. Sirve de registro de actividad y para restaurar versiones.
CREATE TABLE content_revisions (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	entity TEXT NOT NULL,                -- page | post | redirect | media | settings
	entity_id TEXT NOT NULL,
	action TEXT NOT NULL,                -- create | update | delete | restore
	data TEXT,                           -- JSON de la fila (null al borrar)
	actor TEXT NOT NULL,                 -- email de quien hizo el cambio
	created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX content_revisions_entity_idx ON content_revisions (entity, entity_id, id DESC);

-- Ajustes globales (JSON por clave). 'business': datos del negocio del schema LocalBusiness.
CREATE TABLE settings (
	key TEXT PRIMARY KEY,
	value TEXT NOT NULL,
	updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	updated_by TEXT
);

-- Blog: alt de la portada, imagen OG, noindex y quién editó.
-- Programar = published = 1 con published_at en el futuro (lo filtra src/lib/blog.ts).
ALTER TABLE posts ADD COLUMN cover_alt TEXT NOT NULL DEFAULT '';
ALTER TABLE posts ADD COLUMN og_image TEXT NOT NULL DEFAULT '';
ALTER TABLE posts ADD COLUMN noindex INTEGER NOT NULL DEFAULT 0;
ALTER TABLE posts ADD COLUMN updated_by TEXT;
