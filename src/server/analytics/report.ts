import { gte } from "drizzle-orm";
import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { env } from "@/lib/env";
import {
	DIMENSION_KEYS,
	RANGES,
	reportQuery,
	type Dimension,
	type PageRow,
	type Point,
	type RangeKey,
	type Realtime,
	type Report,
	type ReportQuery,
	type ReportResponse,
	type SessionRow,
	type Totals,
} from "@/lib/site-analytics";
import { db, schema } from "../db";
import { need, type AdminVars } from "../http";
import { laClock } from "./collect";
import { C, DATASET } from "./columns";

// GET /api/admin/analytics          → el reporte del rango (?range=28d&channel=…&city=…)
// GET /api/admin/analytics/realtime → últimos 5 minutos
//
// Lee Analytics Engine con la SQL API (una consulta por bloque, en paralelo). Casi todo
// sale de una subconsulta por visita (sessionSub): de ahí rebote, conversión y las tablas
// por canal / ciudad / dispositivo cuentan visitas, no eventos sueltos.

export const adminAnalytics = new Hono<AdminVars>();
adminAnalytics.use("*", need({ analytics: ["view"] }));

adminAnalytics.get("/", async (c) => {
	const missing = (["CF_ACCOUNT_ID", "CF_ANALYTICS_TOKEN"] as const).filter((k) => !env[k]);
	if (missing.length) return c.json({ configured: false, missing } satisfies ReportResponse);
	return c.json(await buildReport(reportQuery.parse(c.req.query())));
});

adminAnalytics.get("/realtime", async (c) => {
	if (!env.CF_ACCOUNT_ID || !env.CF_ANALYTICS_TOKEN) return c.json(null);
	const w = `timestamp > NOW() - INTERVAL '5' MINUTE`;
	const [[t], pages, cities] = await Promise.all([
		sql(`SELECT count(DISTINCT ${C.visitor}) AS visitors, sumIf(${SI}, ${isT("pageview")}) AS pageviews FROM ${DATASET} WHERE ${w}`),
		sql(`SELECT ${C.path} AS key, argMax(${C.title}, timestamp) AS title, count(DISTINCT ${C.visitor}) AS visitors FROM ${DATASET} WHERE ${w} GROUP BY key ORDER BY visitors DESC LIMIT 8`),
		sql(`SELECT ${C.city} AS key, count(DISTINCT ${C.visitor}) AS visitors FROM ${DATASET} WHERE ${w} GROUP BY key ORDER BY visitors DESC LIMIT 5`),
	]);
	return c.json({
		visitors: n(t?.visitors),
		pageviews: n(t?.pageviews),
		pages: pages.map((r) => ({ key: s(r.key), title: s(r.title), visitors: n(r.visitors) })),
		cities: cities.map((r) => ({ key: s(r.key), visitors: n(r.visitors) })),
	} satisfies Realtime);
});

// ---------- SQL API ----------

const SI = "_sample_interval";
const isT = (t: string) => `${C.type} = '${t}'`;
type Row = Record<string, unknown>;
const n = (v: unknown) => {
	const x = Number(v);
	return Number.isFinite(x) ? x : 0;
};
const s = (v: unknown) => (v == null ? "" : String(v));

async function sql(query: string): Promise<Row[]> {
	const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/analytics_engine/sql`, {
		method: "POST",
		headers: { Authorization: `Bearer ${env.CF_ANALYTICS_TOKEN}` },
		body: `${query} FORMAT JSON`,
	});
	const text = await res.text();
	if (!res.ok) {
		// Antes del primer evento el dataset no existe todavía: es un reporte vacío, no un error.
		if (/unknown table|does not exist|not found/i.test(text) && text.includes(DATASET)) return [];
		console.error("analytics sql", res.status, text.slice(0, 500), query);
		throw new HTTPException(502, { message: res.status === 401 || res.status === 403 ? "Analytics token rejected. Check CF_ANALYTICS_TOKEN (Account Analytics: Read)." : `Analytics query failed (${res.status})` });
	}
	return (JSON.parse(text) as { data?: Row[] }).data ?? [];
}

/** Literal SQL. Los valores vienen del querystring del CMS: se escapan siempre. */
const lit = (v: string) => `'${v.replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`;

// ---------- rango ----------

const addDays = (day: string, d: number) => new Date(Date.parse(`${day}T00:00:00Z`) + d * 86_400_000).toISOString().slice(0, 10);
const diffDays = (a: string, b: string) => Math.round((Date.parse(`${a}T00:00:00Z`) - Date.parse(`${b}T00:00:00Z`)) / 86_400_000);
const RETENTION_DAYS = 90;

function rangeOf(key: RangeKey) {
	const { days, offset } = RANGES[key];
	const today = laClock(new Date()).day;
	const end = addDays(today, -offset);
	const start = addDays(end, -(days - 1));
	const prevEnd = addDays(start, -1);
	const prevStart = addDays(prevEnd, -(days - 1));
	// Analytics Engine guarda 3 meses: un periodo anterior que no entra entero no se compara.
	const hasPrev = diffDays(today, prevStart) <= RETENTION_DAYS;
	// Margen de 2 días sobre el filtro por día (LA) para que el filtro por timestamp (UTC) no corte nada.
	const lookback = Math.min(diffDays(today, hasPrev ? prevStart : start) + 2, 93);
	return { key, start, end, prevStart, prevEnd, hasPrev, hourly: days === 1, lookback };
}
type Range = ReturnType<typeof rangeOf>;

const DIM_COL: Record<Dimension, string> = {
	page: C.path,
	type: C.pageType,
	channel: C.channel,
	referrer: C.referrer,
	source: C.source,
	medium: C.medium,
	campaign: C.campaign,
	country: C.country,
	region: C.region,
	city: C.city,
	device: C.device,
	browser: C.browser,
	os: C.os,
	lang: C.lang,
};

/** "(none)" en el CMS = valor vacío (tráfico directo, sin UTM…). */
export const NONE = "(none)";

function whereOf(r: Range, q: ReportQuery, from: string, to = r.end) {
	const parts = [`timestamp > NOW() - INTERVAL '${r.lookback}' DAY`, `${C.day} >= ${lit(from)}`, `${C.day} <= ${lit(to)}`];
	for (const k of DIMENSION_KEYS) {
		const v = q[k];
		if (v !== undefined) parts.push(`${DIM_COL[k]} = ${lit(v === NONE ? "" : v)}`);
	}
	return parts.join(" AND ");
}

// ---------- visitas ----------

/** Una fila por visita (carga de página), con sus totales y las columnas extra pedidas. */
function sessionSub(where: string, extra: Record<string, string> = {}) {
	const cols = Object.entries(extra).map(([alias, expr]) => `, ${expr} AS ${alias}`).join("");
	return `SELECT ${C.session} AS sid, argMin(${C.visitor}, timestamp) AS v, argMin(${C.day}, timestamp) AS d,
		sumIf(${SI}, ${isT("pageview")}) AS spv,
		sumIf(${C.engagedMs}, ${isT("engage")}) AS seng,
		sumIf(${SI}, ${isT("lead")}) AS sleads,
		sumIf(${SI}, ${isT("call")}) AS scalls${cols}
		FROM ${DATASET} WHERE ${where} GROUP BY sid HAVING spv > 0`;
}

// Rebote = una sola página y menos de 10 s con la pestaña visible. Conversión = formulario o clic al teléfono.
// Las columnas de la subconsulta llevan prefijo "s": con el mismo nombre que los alias de afuera
// (sum(leads) AS leads) Analytics Engine resuelve mal la referencia y la consulta falla.
const TOTALS = `count(DISTINCT v) AS visitors, count() AS sessions, sum(spv) AS pageviews, sum(seng) AS engagedMs,
	countIf(spv <= 1 AND seng < 10000) AS bounced, countIf(sleads + scalls > 0) AS converted, sum(sleads) AS leads, sum(scalls) AS calls`;

const totalsOf = (r: Row | undefined): Totals => ({
	visitors: n(r?.visitors),
	sessions: n(r?.sessions),
	pageviews: n(r?.pageviews),
	engagedMs: n(r?.engagedMs),
	bounced: n(r?.bounced),
	converted: n(r?.converted),
	leads: n(r?.leads),
	calls: n(r?.calls),
});

/** Tabla por una o más dimensiones de la visita (toda la visita comparte el valor: se toma el de su primer evento). */
async function bySession(where: string, keys: string[], limit = 50): Promise<SessionRow[]> {
	const extra = Object.fromEntries(keys.map((expr, i) => [`k${i + 1}`, expr]));
	const group = keys.map((_, i) => `k${i + 1}`).join(", ");
	const select = keys.map((_, i) => `k${i + 1} AS ${["key", "key2", "key3"][i]}`).join(", ");
	const rows = await sql(`SELECT ${select}, ${TOTALS} FROM (${sessionSub(where, extra)}) GROUP BY ${group} ORDER BY sessions DESC LIMIT ${limit}`);
	return rows.map((r) => ({ ...totalsOf(r), key: s(r.key), ...(keys.length > 1 && { key2: s(r.key2) }), ...(keys.length > 2 && { key3: s(r.key3) }) }));
}

// Analytics Engine no acepta min()/max() sobre texto: el valor del primer evento de la visita.
const min = (col: string) => `argMin(${col}, timestamp)`;

// ---------- reporte ----------

async function buildReport(q: ReportQuery): Promise<Report> {
	const r = rangeOf(q.range);
	const cur = whereOf(r, q, r.start);
	const both = whereOf(r, q, r.hasPrev ? r.prevStart : r.start);
	const ev = (t: string) => `${cur} AND ${isT(t)}`;

	const [
		periodRows,
		seriesRows,
		pageRows,
		entries,
		exits,
		channels,
		referrers,
		campaigns,
		cities,
		regions,
		countries,
		devices,
		browsers,
		os,
		langs,
		heatRows,
		leadRows,
		[vit],
		[inp],
		vitDevice,
		inbox,
	] = await Promise.all([
		sql(`SELECT if(d >= ${lit(r.start)}, 'cur', 'prev') AS k, ${TOTALS} FROM (${sessionSub(both)}) GROUP BY k`),
		sql(
			`SELECT ${C.day} AS day${r.hourly ? `, ${C.hour} AS hour` : ""},
			count(DISTINCT ${C.visitor}) AS visitors, count(DISTINCT ${C.session}) AS sessions,
			sumIf(${SI}, ${isT("pageview")}) AS pageviews, sumIf(${SI}, ${isT("lead")}) AS leads, sumIf(${SI}, ${isT("call")}) AS calls
			FROM ${DATASET} WHERE ${both} GROUP BY day${r.hourly ? ", hour" : ""}`,
		),
		sql(
			`SELECT ${C.path} AS key, argMax(${C.title}, timestamp) AS title,
			sumIf(${SI}, ${isT("pageview")}) AS pageviews, count(DISTINCT ${C.visitor}) AS visitors,
			sumIf(${C.engagedMs}, ${isT("engage")}) AS engagedMs, avgIf(${C.scroll}, ${isT("engage")} AND ${C.scroll} > 0) AS scroll,
			sumIf(${SI}, ${isT("pageview")} AND ${C.seq} = 1) AS entries,
			sumIf(${SI}, ${isT("lead")}) AS leads, sumIf(${SI}, ${isT("call")}) AS calls
			FROM ${DATASET} WHERE ${cur} GROUP BY key HAVING pageviews > 0 ORDER BY pageviews DESC LIMIT 100`,
		),
		bySession(cur, [`argMin(${C.path}, if(${isT("pageview")}, ${C.seq}, 100000.0))`]),
		sql(
			`SELECT k1 AS key, count() AS exits FROM (${sessionSub(cur, { k1: `argMax(${C.path}, if(${isT("pageview")}, ${C.seq}, -1.0))` })}) GROUP BY key ORDER BY exits DESC LIMIT 50`,
		),
		bySession(cur, [min(C.channel)]),
		bySession(cur, [min(C.referrer)]),
		bySession(cur, [min(C.source), min(C.medium), min(C.campaign)]),
		bySession(cur, [min(C.city), min(C.region), min(C.country)]),
		bySession(cur, [min(C.region), min(C.country)]),
		bySession(cur, [min(C.country)]),
		bySession(cur, [min(C.device)]),
		bySession(cur, [min(C.browser)]),
		bySession(cur, [min(C.os)]),
		bySession(cur, [min(C.lang)]),
		sql(`SELECT ${C.weekday} AS wd, ${C.hour} AS hour, sum(${SI}) AS pageviews FROM ${DATASET} WHERE ${ev("pageview")} GROUP BY wd, hour`),
		sql(`SELECT ${C.extra} AS key, sum(${SI}) AS leads FROM ${DATASET} WHERE ${ev("lead")} GROUP BY key ORDER BY leads DESC`),
		// p75, como reporta Google (Core Web Vitals). Solo la carga inicial trae LCP/CLS.
		sql(
			`SELECT quantileExactWeighted(0.75)(${C.lcp}, ${SI}) AS lcp, quantileExactWeighted(0.75)(${C.cls}, ${SI}) AS cls, count() AS samples
			FROM ${DATASET} WHERE ${cur} AND ${C.hasVitals} = 1 AND ${C.lcp} > 0`,
		),
		sql(`SELECT quantileExactWeighted(0.75)(${C.inp}, ${SI}) AS inp FROM ${DATASET} WHERE ${cur} AND ${C.hasVitals} = 1 AND ${C.inp} > 0`),
		sql(
			`SELECT ${C.device} AS key, quantileExactWeighted(0.75)(${C.lcp}, ${SI}) AS lcp, count() AS samples
			FROM ${DATASET} WHERE ${cur} AND ${C.hasVitals} = 1 AND ${C.lcp} > 0 GROUP BY key ORDER BY samples DESC`,
		),
		inboxLeads(r),
	]);

	const totals = totalsOf(periodRows.find((x) => x.k === "cur"));
	const prevRow = periodRows.find((x) => x.k === "prev");

	return {
		configured: true,
		range: { key: r.key, start: r.start, end: r.end, prevStart: r.prevStart, prevEnd: r.prevEnd, hourly: r.hourly, hasPrev: r.hasPrev },
		totals,
		prevTotals: r.hasPrev ? totalsOf(prevRow) : null,
		...seriesOf(r, seriesRows),
		pages: pageRows.map(
			(x): PageRow => ({
				key: s(x.key),
				title: s(x.title),
				pageviews: n(x.pageviews),
				visitors: n(x.visitors),
				engagedMs: n(x.engagedMs),
				scroll: n(x.scroll),
				entries: n(x.entries),
				leads: n(x.leads),
				calls: n(x.calls),
			}),
		),
		entries,
		exits: exits.map((x) => ({ key: s(x.key), exits: n(x.exits) })),
		channels,
		referrers,
		campaigns: campaigns.filter((x) => x.key || x.key2 || x.key3),
		cities,
		regions,
		countries,
		devices,
		browsers,
		os,
		langs,
		heatmap: heatRows.map((x) => ({ wd: n(x.wd), hour: n(x.hour), pageviews: n(x.pageviews) })),
		leadForms: leadRows.map((x) => ({ key: s(x.key), leads: n(x.leads) })),
		vitals: {
			lcp: vit && n(vit.samples) ? n(vit.lcp) : null,
			cls: vit && n(vit.samples) ? n(vit.cls) : null,
			inp: inp && n(inp.inp) ? n(inp.inp) : null,
			samples: n(vit?.samples),
			byDevice: vitDevice.map((x) => ({ key: s(x.key), lcp: n(x.lcp) || null, samples: n(x.samples) })),
		},
		inbox: { leads: inbox.cur, prevLeads: r.hasPrev ? inbox.prev : null },
		generatedAt: new Date().toISOString(),
	};
}

/** Serie del periodo y la del anterior, alineadas punto a punto (días, u horas si es un solo día). */
function seriesOf(r: Range, rows: Row[]) {
	const key = (day: string, hour?: number) => (r.hourly ? `${day} ${hour}` : day);
	const byKey = new Map(rows.map((x) => [key(s(x.day), n(x.hour)), x]));
	const point = (k: string, label: string): Point => {
		const x = byKey.get(k);
		return { label, visitors: n(x?.visitors), sessions: n(x?.sessions), pageviews: n(x?.pageviews), leads: n(x?.leads), calls: n(x?.calls) };
	};
	if (r.hourly) {
		const hours = Array.from({ length: 24 }, (_, h) => h);
		return {
			series: hours.map((h) => point(key(r.end, h), `${r.end}T${String(h).padStart(2, "0")}`)),
			prevSeries: r.hasPrev ? hours.map((h) => point(key(r.prevEnd, h), `${r.prevEnd}T${String(h).padStart(2, "0")}`)) : [],
		};
	}
	const days = diffDays(r.end, r.start) + 1;
	return {
		series: Array.from({ length: days }, (_, i) => addDays(r.start, i)).map((d) => point(d, d)),
		prevSeries: r.hasPrev ? Array.from({ length: days }, (_, i) => addDays(r.prevStart, i)).map((d) => point(d, d)) : [],
	};
}

/** Leads guardados en D1 (la bandeja real), por día de LA. No depende del tracker ni de filtros. */
async function inboxLeads(r: Range) {
	const since = new Date(Date.parse(`${r.hasPrev ? r.prevStart : r.start}T00:00:00Z`) - 86_400_000).toISOString();
	const rows = await db().select({ at: schema.leads.createdAt }).from(schema.leads).where(gte(schema.leads.createdAt, since));
	let cur = 0;
	let prev = 0;
	for (const { at } of rows) {
		const d = laClock(new Date(at)).day;
		if (d >= r.start && d <= r.end) cur++;
		else if (d >= r.prevStart && d <= r.prevEnd) prev++;
	}
	return { cur, prev };
}
