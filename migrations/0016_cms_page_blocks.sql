-- Constructor de páginas (CMS › Pages › Edit page): las secciones de la página en orden.
-- JSON [{ id, type, hidden, props }] validado con src/lib/page-blocks. NULL = la
-- composición del diseño (DEFAULT_LAYOUTS): la página se ve como siempre.
ALTER TABLE pages ADD COLUMN blocks TEXT;
