import type { Totals } from "@/lib/site-analytics";

const int = new Intl.NumberFormat("en-US");
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

export const fmtInt = (n: number) => (n >= 100_000 ? compact.format(n) : int.format(Math.round(n)));
export const fmtPct = (n: number, digits = 1) => `${(n * 100).toFixed(n * 100 >= 10 || n === 0 ? 0 : digits)}%`;

/** 83_000 → "1m 23s" */
export function fmtDuration(ms: number) {
	const s = Math.round(ms / 1000);
	if (s < 60) return `${s}s`;
	const m = Math.floor(s / 60);
	return m < 60 ? `${m}m ${String(s % 60).padStart(2, "0")}s` : `${Math.floor(m / 60)}h ${m % 60}m`;
}

export const ratio = (a: number, b: number) => (b > 0 ? a / b : 0);

/** Métricas derivadas de una fila de visitas. */
export const derived = (t: Totals) => ({
	conversion: ratio(t.converted, t.sessions),
	bounce: ratio(t.bounced, t.sessions),
	timePerVisit: ratio(t.engagedMs, t.sessions),
	pagesPerVisit: ratio(t.pageviews, t.sessions),
});

/** Cambio relativo vs. el periodo anterior; null si no hay base. */
export const delta = (cur: number, prev: number | undefined | null) => (prev == null || prev === 0 ? (cur > 0 && prev === 0 ? Infinity : null) : (cur - prev) / prev);

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
const langNames = new Intl.DisplayNames(["en"], { type: "language" });

export function countryName(code: string) {
	if (!code || code === "XX" || code === "T1") return "Unknown";
	try {
		return regionNames.of(code) ?? code;
	} catch {
		return code;
	}
}

/** "US" → 🇺🇸 */
export const flag = (code: string) => (/^[A-Z]{2}$/.test(code) && code !== "XX" ? String.fromCodePoint(...[...code].map((c) => 0x1f1a5 + c.charCodeAt(0))) : "🌐");

export function langName(code: string) {
	if (!code) return "Unknown";
	try {
		return langNames.of(code) ?? code;
	} catch {
		return code;
	}
}

export const LEAD_FORMS: Record<string, string> = {
	contact: "Contact page form",
	"home-hero": "Home page quote form",
	"service-quote": "Service page quote form",
	chatbot: "Chatbot",
};

/** "Move-Out Cleaning Checklist | Cleaning Paradise Blog" → "Move-Out Cleaning Checklist" */
export const shortTitle = (t: string) => t.replace(/\s*[|·–-]\s*Cleaning Paradise.*$/i, "").trim();

const dayFmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const dayLongFmt = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** "2026-12-08" → "Dec 8"; "2026-12-08T15" → "3 PM" */
export function pointLabel(label: string, long = false) {
	const [day, hour] = label.split("T");
	if (hour !== undefined) {
		const h = Number(hour);
		const hh = `${h % 12 || 12} ${h < 12 ? "AM" : "PM"}`;
		return long ? `${dayLongFmt.format(new Date(`${day}T00:00:00Z`))}, ${hh}` : hh;
	}
	return (long ? dayLongFmt : dayFmt).format(new Date(`${day}T00:00:00Z`));
}

export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const hourLabel = (h: number) => `${h % 12 || 12}${h < 12 ? "a" : "p"}`;
