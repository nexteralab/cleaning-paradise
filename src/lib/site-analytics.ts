import { z } from "zod";

// Contrato de CMS › Analytics, compartido por el tracker del sitio, el servidor y el CMS.
// Sin cookies ni storage: la "visita" es una carga de página (id aleatorio en memoria) y el
// "visitante" un hash diario de IP + navegador que calcula el servidor (no se guarda la IP).

export const EVENT_TYPES = ["pageview", "engage", "lead", "call"] as const;
export type EventType = (typeof EVENT_TYPES)[number];

const str = (max: number) => z.string().trim().max(max).default("");
const num = (max: number) => z.number().finite().min(0).max(max);

/** Lo que manda el navegador a POST /api/e. Claves cortas: viaja en cada navegación. */
export const eventInput = z.object({
	t: z.enum(EVENT_TYPES),
	/** path sin query (ej. "/blog/x") */
	p: z.string().max(300).regex(/^\/[^\s]*$/),
	/** título del documento */
	ti: str(150),
	/** document.referrer de la carga (la adquisición de toda la visita) */
	r: str(500),
	/** UTM de la URL de entrada */
	us: str(100),
	um: str(100),
	uc: str(100),
	/** gclid / fbclid / msclkid en la URL de entrada → tráfico pagado */
	ck: z.boolean().default(false),
	/** id de la visita (aleatorio por carga de página, solo en memoria) */
	s: z.string().regex(/^[a-z0-9]{8,24}$/),
	/** n.º de página vista dentro de la visita (1 = página de entrada) */
	n: z.number().int().min(0).max(1000).default(0),
	/** engage: ms con la pestaña visible y % máximo de scroll */
	e: num(3_600_000).default(0),
	sc: num(100).default(0),
	/** Web Vitals de la carga (solo en el primer engage de la visita) */
	lcp: num(120_000).optional(),
	cls: num(100).optional(),
	inp: num(120_000).optional(),
	/** ancho de pantalla (CSS px) y navigator.language */
	w: z.number().int().min(0).max(20_000).default(0),
	l: str(20),
	/** lead: formulario de origen; call: número */
	x: str(60),
});
export type EventInput = z.input<typeof eventInput>;

// ---------- lo que se puede filtrar / agrupar en el CMS ----------

export const DIMENSIONS = {
	page: "Page",
	type: "Page type",
	channel: "Channel",
	referrer: "Referrer",
	source: "UTM source",
	medium: "UTM medium",
	campaign: "UTM campaign",
	country: "Country",
	region: "Region",
	city: "City",
	device: "Device",
	browser: "Browser",
	os: "OS",
	lang: "Language",
} as const;
export type Dimension = keyof typeof DIMENSIONS;
export const DIMENSION_KEYS = Object.keys(DIMENSIONS) as Dimension[];

export const RANGES = {
	today: { label: "Today", days: 1, offset: 0 },
	yesterday: { label: "Yesterday", days: 1, offset: 1 },
	"7d": { label: "Last 7 days", days: 7, offset: 0 },
	"28d": { label: "Last 28 days", days: 28, offset: 0 },
	"90d": { label: "Last 90 days", days: 90, offset: 0 },
} as const;
export type RangeKey = keyof typeof RANGES;

/** Querystring de /api/admin/analytics y de la página del CMS (?range=7d&channel=Organic+Search…). */
export const reportQuery = z.object({
	range: z.enum(Object.keys(RANGES) as [RangeKey, ...RangeKey[]]).catch("28d"),
	...(Object.fromEntries(DIMENSION_KEYS.map((k) => [k, z.string().max(300).optional().catch(undefined)])) as Record<
		Dimension,
		z.ZodCatch<z.ZodOptional<z.ZodString>>
	>),
});
export type ReportQuery = z.infer<typeof reportQuery>;

export const CHANNELS = ["Organic Search", "Direct", "Social", "Referral", "AI Assistants", "Paid", "Email"] as const;

/** Zona del negocio: días, horas y "hoy" del reporte. */
export const TZ = "America/Los_Angeles";

// ---------- lo que devuelve el reporte ----------

export type Totals = {
	visitors: number;
	sessions: number;
	pageviews: number;
	engagedMs: number;
	bounced: number;
	converted: number;
	leads: number;
	calls: number;
};

/** Fila de una tabla agrupada por sesión (canales, entradas, ciudades…). */
export type SessionRow = Totals & { key: string; key2?: string; key3?: string };

export type PageRow = {
	key: string;
	title: string;
	pageviews: number;
	visitors: number;
	engagedMs: number;
	scroll: number;
	entries: number;
	leads: number;
	calls: number;
};

export type Point = { label: string; visitors: number; sessions: number; pageviews: number; leads: number; calls: number };

export type Report = {
	configured: true;
	range: { key: RangeKey; start: string; end: string; prevStart: string; prevEnd: string; hourly: boolean; hasPrev: boolean };
	totals: Totals;
	prevTotals: Totals | null;
	series: Point[];
	prevSeries: Point[];
	pages: PageRow[];
	entries: SessionRow[];
	exits: { key: string; exits: number }[];
	channels: SessionRow[];
	referrers: SessionRow[];
	campaigns: SessionRow[];
	cities: SessionRow[];
	regions: SessionRow[];
	countries: SessionRow[];
	devices: SessionRow[];
	browsers: SessionRow[];
	os: SessionRow[];
	langs: SessionRow[];
	heatmap: { wd: number; hour: number; pageviews: number }[];
	leadForms: { key: string; leads: number }[];
	vitals: { lcp: number | null; cls: number | null; inp: number | null; samples: number; byDevice: { key: string; lcp: number | null; samples: number }[] };
	inbox: { leads: number; prevLeads: number | null };
	generatedAt: string;
};

export type ReportResponse = Report | { configured: false; missing: string[] };

export type Realtime = { visitors: number; pageviews: number; pages: { key: string; title: string; visitors: number }[]; cities: { key: string; visitors: number }[] };
