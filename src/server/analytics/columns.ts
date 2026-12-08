// Layout del dataset cp_events de Analytics Engine. Analytics Engine solo conoce
// blob1..20 (texto) y double1..20 (números): este archivo es el único lugar que dice qué
// es cada uno. Escribir (collect.ts) y leer (report.ts) pasan por aquí.
//
// NUNCA reordenar: los datos viejos (3 meses) quedan con el layout con que se escribieron.
// Para agregar algo, usar el siguiente blob/double libre.

const BLOBS = [
	"type", // blob1   pageview | engage | lead | call
	"path", // blob2
	"pageType", // blob3   Home | Service | City | Blog post…
	"visitor", // blob4   hash diario
	"session", // blob5   id por carga de página
	"channel", // blob6
	"referrer", // blob7   host
	"source", // blob8   utm_source
	"medium", // blob9   utm_medium
	"campaign", // blob10  utm_campaign
	"country", // blob11  ISO-2
	"region", // blob12
	"city", // blob13
	"device", // blob14
	"browser", // blob15
	"os", // blob16
	"day", // blob17  YYYY-MM-DD (America/Los_Angeles)
	"extra", // blob18  lead: formulario · call: número
	"lang", // blob19
	"title", // blob20
] as const;

const DOUBLES = [
	"seq", // double1  n.º de página en la visita (1 = entrada)
	"engagedMs", // double2
	"scroll", // double3  % máximo
	"hour", // double4  0-23 (LA)
	"weekday", // double5  0 = domingo (LA)
	"lcp", // double6  ms
	"cls", // double7
	"inp", // double8  ms
	"hasVitals", // double9  1 si el evento trae Web Vitals
] as const;

type Blob = (typeof BLOBS)[number];
type Double = (typeof DOUBLES)[number];

/** Nombre de la columna SQL: C.path → "blob2", C.seq → "double1". */
export const C = Object.fromEntries([
	...BLOBS.map((k, i) => [k, `blob${i + 1}`]),
	...DOUBLES.map((k, i) => [k, `double${i + 1}`]),
]) as Record<Blob | Double, string>;

/** Data point en el orden del layout. */
export function ROW(v: Record<Blob, string> & Record<Double, number> & { index: string }): AnalyticsEngineDataPoint {
	return {
		blobs: BLOBS.map((k) => v[k].slice(0, 300)),
		doubles: DOUBLES.map((k) => v[k]),
		indexes: [v.index],
	};
}

export const DATASET = "cp_events";
