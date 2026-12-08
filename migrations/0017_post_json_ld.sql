-- JSON-LD extra por post (CMS › Blog › post › Google & sharing, solo rol admin).
-- Se suma al schema que el post ya genera (WebPage + BlogPosting + Breadcrumb).
ALTER TABLE posts ADD COLUMN json_ld TEXT NOT NULL DEFAULT '[]';
