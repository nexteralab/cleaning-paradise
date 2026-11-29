import type { PageBlock } from "@/lib/page-blocks";
import type { Json, PageContent, SiteFaq } from "@/server/content";

// Vista previa en vivo del CMS. El editor (mismo origen) escribe el borrador en
// localStorage y avisa por BroadcastChannel; la página pública abierta en un iframe con
// ?cms-preview lo aplica encima de lo guardado. Nada se guarda en la base hasta "Save".

export const PREVIEW_PARAM = "cms-preview";
const KEY = "cms-preview-draft";
const CHANNEL = "cms-preview";

export interface PreviewDraft {
	cities?: Record<string, { [k: string]: Json }>;
	faqs?: Record<string, SiteFaq[]>;
	blocks?: Record<string, PageBlock[]>;
}

export const isPreview = () => typeof window !== "undefined" && new URLSearchParams(window.location.search).has(PREVIEW_PARAM);

function readDraft(): PreviewDraft {
	try {
		return JSON.parse(localStorage.getItem(KEY) ?? "{}") as PreviewDraft;
	} catch {
		return {};
	}
}

/** Contenido guardado de una página + el borrador del editor (solo en el iframe de preview). */
export function withPageDraft(path: string, c: PageContent): PageContent {
	const d = readDraft();
	const slug = path.startsWith("/locations/") ? path.slice("/locations/".length) : null;
	return {
		blocks: d.blocks?.[path] ?? c.blocks,
		faqs: d.faqs?.[path] ?? c.faqs,
		city: (slug && d.cities?.[slug]) || c.city,
	};
}

/** Ediciones de las ciudades + borrador (tarjetas de /locations en el preview). */
export const withCityDraft = (cities: Record<string, { [k: string]: Json }>) => ({ ...cities, ...readDraft().cities });

/** Editor → preview: reemplaza la parte `key` del borrador y avisa a los iframes abiertos. */
export function publishDraft(patch: PreviewDraft) {
	try {
		const d = readDraft();
		const next: PreviewDraft = { cities: { ...d.cities, ...patch.cities }, faqs: { ...d.faqs, ...patch.faqs }, blocks: { ...d.blocks, ...patch.blocks } };
		localStorage.setItem(KEY, JSON.stringify(next));
		new BroadcastChannel(CHANNEL).postMessage("draft");
	} catch {
		// sin localStorage (modo privado estricto): el preview muestra lo guardado
	}
}

export function clearDraft() {
	try {
		localStorage.removeItem(KEY);
		new BroadcastChannel(CHANNEL).postMessage("draft");
	} catch {}
}

/** En el iframe: llama a `onChange` cada vez que el editor publica un borrador. */
export function onDraftChange(onChange: () => void) {
	const ch = new BroadcastChannel(CHANNEL);
	ch.onmessage = onChange;
	return () => ch.close();
}
