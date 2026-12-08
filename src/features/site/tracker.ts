import { useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import type { EventInput, EventType } from "@/lib/site-analytics";
import { isPreview } from "./preview";

// Tracker de CMS › Analytics. Sin cookies ni localStorage/sessionStorage: todo vive en
// memoria de esta carga de página. Una "visita" = una carga + sus navegaciones del router.
//
// Eventos (POST /api/e, fetch keepalive para que salgan aunque se cierre la pestaña):
//   pageview — cada cambio de ruta (el router no recarga, así que el servidor no lo ve)
//   engage   — al salir de una página o esconder la pestaña: tiempo visible + scroll máximo
//              (+ Web Vitals de la carga, una sola vez)
//   lead     — formulario confirmado por el servidor (trackLead)
//   call     — clic en un enlace tel:

const inBrowser = typeof window !== "undefined";

const visit = inBrowser
	? (() => {
			const url = new URL(location.href);
			const q = (k: string) => url.searchParams.get(k) ?? "";
			return {
				id: crypto.getRandomValues(new Uint32Array(2)).reduce((a, x) => a + x.toString(36), "").slice(0, 16).padEnd(8, "0"),
				referrer: document.referrer,
				us: q("utm_source"),
				um: q("utm_medium"),
				uc: q("utm_campaign"),
				ck: ["gclid", "gbraid", "wbraid", "fbclid", "msclkid"].some((k) => url.searchParams.has(k)),
				seq: 0,
			};
		})()
	: null;

// Página actual: tiempo visible acumulado y scroll máximo desde la última vez que se mandó.
const page = { path: "", title: "", visibleMs: 0, visibleSince: 0, scroll: 0 };
const vitals = { lcp: 0, cls: 0, inp: 0, sent: false };

const enabled = () => inBrowser && !isPreview() && !navigator.webdriver;

function send(t: EventType, extra: Partial<EventInput> = {}) {
	if (!enabled() || !visit) return;
	const body: EventInput = {
		t,
		p: page.path || location.pathname,
		ti: (page.title || document.title).slice(0, 150), // engage sale con la página ya cambiada
		r: visit.referrer.slice(0, 500),
		us: visit.us.slice(0, 100),
		um: visit.um.slice(0, 100),
		uc: visit.uc.slice(0, 100),
		ck: visit.ck,
		s: visit.id,
		n: visit.seq,
		w: Math.round(screen.width),
		l: navigator.language.slice(0, 20),
		...extra,
	};
	fetch("/api/e", { method: "POST", keepalive: true, headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).catch(() => {});
}

/** Manda el tiempo y scroll pendientes de la página actual (si hay algo que mandar). */
function flushEngage() {
	if (!page.path) return;
	if (page.visibleSince) page.visibleMs += performance.now() - page.visibleSince;
	page.visibleSince = document.visibilityState === "visible" ? performance.now() : 0;
	const e = Math.round(page.visibleMs);
	if (e < 300 && !page.scroll) return;
	const withVitals = !vitals.sent && vitals.lcp > 0;
	send("engage", {
		e: Math.min(e, 3_600_000),
		sc: Math.round(page.scroll),
		...(withVitals && { lcp: Math.round(vitals.lcp), cls: Math.round(vitals.cls * 1000) / 1000, inp: Math.round(vitals.inp) }),
	});
	if (withVitals) vitals.sent = true;
	page.visibleMs = 0;
}

function trackScroll() {
	const el = document.documentElement;
	const max = el.scrollHeight - window.innerHeight;
	const pct = max <= 0 ? 100 : (window.scrollY / max) * 100;
	if (pct > page.scroll) page.scroll = Math.min(100, pct);
}

let listening = false;
function listenOnce() {
	if (listening) return;
	listening = true;
	addEventListener("scroll", () => requestAnimationFrame(trackScroll), { passive: true });
	document.addEventListener("visibilitychange", () => {
		if (document.visibilityState === "hidden") flushEngage();
		else page.visibleSince = performance.now();
	});
	addEventListener("pagehide", flushEngage);
	// Todos los tel: del sitio (navbar, footer, bloques del CMS…). Mide intención, no llamadas hechas.
	document.addEventListener("click", (e) => {
		const a = (e.target as Element | null)?.closest?.('a[href^="tel:"]');
		if (a) send("call", { x: (a.getAttribute("href") ?? "").slice(4, 64) });
	});
	observeVitals();
}

/** LCP, CLS e INP (aprox.: la interacción más lenta) de la carga, sin librería. */
function observeVitals() {
	const observe = (type: string, cb: (entries: PerformanceEntry[]) => void, opts: Record<string, unknown> = {}) => {
		try {
			new PerformanceObserver((list) => cb(list.getEntries())).observe({ type, buffered: true, ...opts } as PerformanceObserverInit);
		} catch {
			/* el navegador no lo soporta */
		}
	};
	observe("largest-contentful-paint", (list) => {
		const last = list.at(-1);
		if (last) vitals.lcp = last.startTime;
	});
	observe("layout-shift", (list) => {
		for (const e of list as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!e.hadRecentInput) vitals.cls += e.value;
	});
	observe(
		"event",
		(list) => {
			for (const e of list as (PerformanceEntry & { interactionId?: number })[]) if (e.interactionId && e.duration > vitals.inp) vitals.inp = e.duration;
		},
		{ durationThreshold: 40 },
	);
}

let sentFor = "";

/** En el layout del sitio: una página vista por cada cambio de ruta. */
export function useSiteTracker() {
	// resolvedLocation: la ruta ya cargada (con su <title>), no la que está empezando a cargar.
	const pathname = useRouterState({ select: (s) => s.resolvedLocation?.pathname });
	useEffect(() => {
		if (!enabled() || !visit || !pathname) return;
		listenOnce();
		if (page.path !== pathname) {
			flushEngage(); // cierra la página anterior
			Object.assign(page, { path: pathname, title: "", visibleMs: 0, visibleSince: document.visibilityState === "visible" ? performance.now() : 0, scroll: 0 });
		}
		// Un frame para que el <title> de la nueva ruta ya esté puesto. `sentFor` evita el doble
		// pageview del StrictMode de React (monta, desmonta y vuelve a montar en dev).
		const raf = requestAnimationFrame(() => {
			if (sentFor === pathname) return;
			sentFor = pathname;
			visit.seq += 1;
			page.title = document.title;
			trackScroll();
			send("pageview");
		});
		return () => cancelAnimationFrame(raf);
	}, [pathname]);
}

/** Formulario enviado (lo llama trackLead con el origen: contact, home-hero…). */
export const trackSiteLead = (source: string) => send("lead", { x: source.slice(0, 60) });
