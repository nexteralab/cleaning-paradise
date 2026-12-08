import { useEffect, useImperativeHandle, useRef, type Ref } from "react";

// Cloudflare Turnstile (anti-spam de los formularios de leads). La site key es pública;
// el secret vive en el Worker como TURNSTILE_SECRET y lo verifica src/server/contact.ts.
const SITE_KEY = "0x4AAAAAAGmWuQyuBlB0u3i-";

type TurnstileApi = {
	render: (el: HTMLElement, opts: Record<string, unknown>) => string;
	getResponse: (id: string) => string | undefined;
	reset: (id: string) => void;
	remove: (id: string) => void;
};

/** token(): el token actual ("" si aún no hay). reset(): pide uno nuevo (son de un solo uso). */
export type TurnstileHandle = { token: () => string; reset: () => void };

// El script se carga una sola vez y solo cuando un formulario lo necesita.
let script: Promise<void> | undefined;
function load() {
	return (script ??= new Promise<void>((resolve, reject) => {
		const s = document.createElement("script");
		s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
		s.async = true;
		s.onload = () => resolve();
		s.onerror = () => {
			script = undefined; // reintenta en el próximo montaje
			reject(new Error("turnstile script"));
		};
		document.head.appendChild(s);
	}));
}
const api = () => (window as { turnstile?: TurnstileApi }).turnstile;

/**
 * Widget en modo "interaction-only": invisible salvo que Cloudflare dude del visitante.
 * `action` debe coincidir con el `source` que el formulario manda a /api/contact.
 */
export function Turnstile({ action, ref, className }: { action: string; ref: Ref<TurnstileHandle>; className?: string }) {
	const el = useRef<HTMLDivElement>(null);
	const id = useRef<string>(undefined);

	useImperativeHandle(ref, () => ({
		token: () => (id.current && api()?.getResponse(id.current)) || "",
		reset: () => id.current && api()?.reset(id.current),
	}));

	useEffect(() => {
		let gone = false;
		load()
			.then(() => {
				if (!gone && el.current) id.current = api()!.render(el.current, { sitekey: SITE_KEY, action, appearance: "interaction-only", theme: "light" });
			})
			.catch(() => {}); // sin script el servidor rechaza el envío y el form muestra el error con el teléfono
		return () => {
			gone = true;
			if (id.current) api()?.remove(id.current);
			id.current = undefined;
		};
	}, [action]);

	return <div ref={el} className={className} />;
}
