import { createServerFn } from "@tanstack/react-start";

// Server functions del sitio público. Los imports del servidor son dinámicos para que el
// bundle del cliente no arrastre D1.

/** Lo de todo el sitio (layout _site): SEO por página, negocio y reviews. */
export const getSiteCmsFn = createServerFn({ method: "GET" }).handler(async () => {
	const { getSiteCms } = await import("@/server/content");
	return getSiteCms();
});

/** Lo de una página (su loader): bloques, preguntas y ciudad. */
export const getPageContentFn = createServerFn({ method: "GET" })
	.inputValidator((path: string) => path)
	.handler(async ({ data }) => {
		const { getPageContent } = await import("@/server/content");
		return getPageContent(data);
	});

/** Ediciones de todas las ciudades (tarjetas de /locations). */
export const getCityOverridesFn = createServerFn({ method: "GET" }).handler(async () => {
	const { getCityOverrides } = await import("@/server/content");
	return getCityOverrides();
});

// ponytail: en el preview, lo guardado se pide una vez por página y el borrador se
// aplica en el navegador en cada cambio (sin volver a llamar al servidor).
const previewBase = new Map<string, Awaited<ReturnType<typeof getPageContentFn>>>();

/** Para los loaders: el contenido de la página (y en el preview, con el borrador del editor). */
export async function loadPageContent(path: string) {
	const { isPreview, withPageDraft } = await import("./preview");
	if (!isPreview()) return getPageContentFn({ data: path });
	if (!previewBase.has(path)) previewBase.set(path, await getPageContentFn({ data: path }));
	return withPageDraft(path, previewBase.get(path)!);
}
