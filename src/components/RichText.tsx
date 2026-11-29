import { Link } from "@tanstack/react-router";
import { Fragment } from "react";

// Markdown mínimo para textos del CMS: [texto](/ruta, /ruta#ancla, #ancla, https://, tel:, mailto:) y **negrita**.
// ponytail: sin librería — un parser de 15 líneas; si hace falta más Markdown, usar marked en el servidor.
const TOKEN = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;

export function RichText({ md, linkClassName }: { md: string; linkClassName?: string }) {
	const out: React.ReactNode[] = [];
	let last = 0;
	for (const m of md.matchAll(TOKEN)) {
		if (m.index! > last) out.push(md.slice(last, m.index));
		const [, label, href, bold] = m;
		if (bold) out.push(<strong key={m.index}>{bold}</strong>);
		else if (href!.startsWith("/") && !href!.startsWith("//")) {
			// Ruta del sitio (con #ancla opcional, ej. /terms#sms): navegación del router.
			const [to, hash] = href!.split("#");
			out.push(
				<Link key={m.index} to={to as "/"} hash={hash} className={linkClassName}>
					{label}
				</Link>,
			);
		} else if (/^https?:\/\//.test(href!))
			out.push(
				<a key={m.index} href={href} target="_blank" rel="noopener" className={linkClassName}>
					{label}
				</a>,
			);
		// #ancla, tel:, mailto: → en la misma pestaña.
		else
			out.push(
				<a key={m.index} href={href} className={linkClassName}>
					{label}
				</a>,
			);
		last = m.index! + m[0].length;
	}
	if (last < md.length) out.push(md.slice(last));
	return <Fragment>{out}</Fragment>;
}

/** El mismo texto sin marcas, para JSON-LD y meta descriptions. */
export const plainText = (md: string) => md.replace(TOKEN, (_m, label, _href, bold) => label ?? bold);
