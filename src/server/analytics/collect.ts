import { Hono } from "hono";
import { env } from "@/lib/env";
import { eventInput, TZ, type EventInput } from "@/lib/site-analytics";
import { ROW } from "./columns";

// POST /api/e — un evento del sitio (pageview, engage, lead, call) → un data point en
// Analytics Engine (dataset cp_events). Público y sin cookies. Siempre responde 204:
// el navegador no necesita saber si se descartó (bot, staff, inválido, rate limit).
//
// Qué se descarta:
//   - bots por user agent (los que ejecutan JS; los demás ni llegan aquí)
//   - el equipo: quien tenga sesión del CMS no infla las visitas
//   - más de 120 eventos/min por IP (EVENT_LIMITER)
// La IP solo entra al hash diario del visitante; no se guarda.

const BOT = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|monitor|uptime|python|curl|wget|httpclient|axios|node-fetch|phantom|puppeteer|playwright|selenium|facebookexternalhit|bingpreview|embedly|quora link|vkshare|whatsapp|telegram|discord|slack/i;
const STAFF_COOKIE = /(?:^|;\s*)(?:__Secure-)?better-auth\.session_token=/;

export const collect = new Hono().post("/", async (c) => {
	const done = () => c.body(null, 204);
	if (!env.ANALYTICS) return done();
	const ua = c.req.header("user-agent") ?? "";
	if (!ua || BOT.test(ua) || STAFF_COOKIE.test(c.req.header("cookie") ?? "")) return done();
	const ip = c.req.header("cf-connecting-ip") ?? "";
	if (!((await env.EVENT_LIMITER?.limit({ key: ip || "unknown" }))?.success ?? true)) return done();

	const parsed = eventInput.safeParse(await c.req.json().catch(() => null));
	if (!parsed.success) return done();
	const ev = parsed.data;

	const cf = (c.req.raw as { cf?: IncomingRequestCfProperties }).cf;
	const when = laClock(new Date());
	const visitor = await visitorId(when.day, ip, ua);
	const host = new URL(env.APP_URL).hostname.replace(/^www\./, "");
	const ref = referrerHost(ev.r, host);
	const device = deviceOf(ua, ev.w);

	env.ANALYTICS.writeDataPoint(
		ROW({
			type: ev.t,
			path: normalizePath(ev.p),
			pageType: pageType(ev.p),
			visitor,
			session: ev.s,
			channel: channelOf(ref, ev),
			referrer: ref,
			source: ev.us.toLowerCase(),
			medium: ev.um.toLowerCase(),
			campaign: ev.uc,
			country: cf?.country ?? "",
			region: cf?.region ?? "",
			city: cf?.city ?? "",
			device,
			browser: browserOf(ua),
			os: osOf(ua),
			day: when.day,
			extra: ev.x,
			lang: (ev.l.split("-")[0] ?? "").toLowerCase(),
			title: ev.ti,
			seq: ev.n,
			engagedMs: ev.t === "engage" ? ev.e : 0,
			scroll: ev.t === "engage" ? ev.sc : 0,
			hour: when.hour,
			weekday: when.weekday,
			lcp: ev.lcp ?? 0,
			cls: ev.cls ?? 0,
			inp: ev.inp ?? 0,
			hasVitals: ev.lcp !== undefined ? 1 : 0,
			index: visitor,
		}),
	);
	return done();
});

// ---------- enriquecimiento ----------

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const clockFmt = new Intl.DateTimeFormat("en-US", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", weekday: "short", hourCycle: "h23" });

/** Día (YYYY-MM-DD), hora y día de la semana en la zona del negocio: el reporte agrupa por estos. */
export function laClock(d: Date) {
	const p = Object.fromEntries(clockFmt.formatToParts(d).map((x) => [x.type, x.value]));
	return { day: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) % 24, weekday: WEEKDAYS.indexOf(p.weekday!) };
}

/** Hash diario: el mismo navegador cuenta como un visitante por día y no se puede seguir entre días. */
async function visitorId(day: string, ip: string, ua: string) {
	const data = new TextEncoder().encode(`${env.AUTH_SECRET ?? "cp"}|${day}|${ip}|${ua}`);
	const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", data));
	return [...hash.slice(0, 8)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** "/blog/x/" → "/blog/x" (sin barra final, en minúsculas): una fila por página. */
export const normalizePath = (p: string) => (p.length > 1 ? p.replace(/\/+$/, "") : p).toLowerCase() || "/";

export function pageType(p: string) {
	const path = normalizePath(p);
	if (path === "/") return "Home";
	if (path.startsWith("/blog")) return path === "/blog" ? "Blog index" : "Blog post";
	if (path.startsWith("/cleaning-services-in-wa")) return "Service";
	if (path.startsWith("/locations")) return "City";
	if (path === "/contact") return "Contact";
	if (path === "/about-us") return "About";
	return "Other";
}

/** Host del referrer sin www; vacío si es directo o del mismo sitio. */
export function referrerHost(r: string, ownHost: string) {
	if (!r) return "";
	try {
		const h = new URL(r).hostname.replace(/^www\./, "").toLowerCase();
		return h === ownHost || h === "localhost" || h.endsWith(".workers.dev") ? "" : h;
	} catch {
		return "";
	}
}

const SEARCH = /(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com|search\.yahoo\.com|yahoo\.com|ecosia\.org|baidu\.com|yandex\.[a-z]+|search\.brave\.com|startpage\.com|qwant\.com|aol\.com)$/;
const AI = /(^|\.)(chatgpt\.com|chat\.openai\.com|openai\.com|perplexity\.ai|claude\.ai|gemini\.google\.com|copilot\.microsoft\.com|you\.com|phind\.com|meta\.ai|poe\.com)$/;
const SOCIAL = /(^|\.)(facebook\.com|fb\.com|fb\.me|m\.facebook\.com|l\.facebook\.com|lm\.facebook\.com|instagram\.com|l\.instagram\.com|t\.co|x\.com|twitter\.com|linkedin\.com|lnkd\.in|pinterest\.[a-z.]+|reddit\.com|youtube\.com|youtu\.be|tiktok\.com|nextdoor\.com|threads\.net|snapchat\.com|whatsapp\.com)$/;
const EMAIL = /(^|\.)(mail\.google\.com|outlook\.live\.com|outlook\.office\.com|mail\.yahoo\.com|mail\.aol\.com)$/;
const PAID_MEDIUM = /^(cpc|ppc|paid|paidsearch|paid_search|paid-social|paid_social|paidsocial|display|cpm|banner|ads?)$/;

/** Canal de adquisición, como los "default channel groups" de GA4 (simplificado). */
export function channelOf(ref: string, ev: Pick<EventInput, "us" | "um" | "ck">) {
	const source = (ev.us ?? "").toLowerCase();
	const medium = (ev.um ?? "").toLowerCase();
	if (ev.ck || PAID_MEDIUM.test(medium)) return "Paid";
	if (medium === "email" || medium === "newsletter" || EMAIL.test(ref)) return "Email";
	if (AI.test(ref) || /chatgpt|openai|perplexity|claude|gemini|copilot/.test(source)) return "AI Assistants";
	if (medium === "organic" || SEARCH.test(ref)) return "Organic Search";
	if (medium === "social" || SOCIAL.test(ref) || /facebook|instagram|nextdoor|tiktok|linkedin|youtube|pinterest|reddit/.test(source)) return "Social";
	if (ref || source) return "Referral";
	return "Direct";
}

export function deviceOf(ua: string, width: number) {
	if (/iPad|Tablet|PlayBook|Silk|Kindle/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) return "Tablet";
	if (/Mobi|iPhone|iPod|Android.*Mobile|Windows Phone/i.test(ua)) return "Mobile";
	// iPadOS se presenta como Mac: la pantalla táctil chica lo delata.
	if (/Macintosh/i.test(ua) && width > 0 && width <= 1366 && width >= 744 && /Safari/i.test(ua) && !/Chrome/i.test(ua)) return width <= 1100 ? "Tablet" : "Desktop";
	return "Desktop";
}

export function browserOf(ua: string) {
	if (/Edg(e|A|iOS)?\//.test(ua)) return "Edge";
	if (/OPR\/|Opera/.test(ua)) return "Opera";
	if (/SamsungBrowser\//.test(ua)) return "Samsung Internet";
	if (/FBAN|FBAV|FB_IAB/.test(ua)) return "Facebook app";
	if (/Instagram/.test(ua)) return "Instagram app";
	if (/Firefox\/|FxiOS\//.test(ua)) return "Firefox";
	if (/Chrome\/|CriOS\//.test(ua)) return "Chrome";
	if (/Safari\//.test(ua)) return "Safari";
	return "Other";
}

export function osOf(ua: string) {
	if (/iPhone|iPad|iPod/.test(ua)) return "iOS";
	if (/Android/.test(ua)) return "Android";
	if (/Windows/.test(ua)) return "Windows";
	if (/Mac OS X|Macintosh/.test(ua)) return "macOS";
	if (/CrOS/.test(ua)) return "ChromeOS";
	if (/Linux/.test(ua)) return "Linux";
	return "Other";
}
