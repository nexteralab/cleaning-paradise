import { Fragment, type ReactNode } from "react";

/** Título del CMS: *estrellas* = palabras destacadas (estilo según el bloque), Enter = <br />. Texto plano, nunca HTML. */
export function Rich({ text, accent }: { text: string; accent?: (children: ReactNode, key: number) => ReactNode }) {
	return text.split("*").map((part, i) => {
		const lines = part.split("\n").map((l, j) => (
			<Fragment key={j}>
				{j > 0 && <br />}
				{l}
			</Fragment>
		));
		if (i % 2 === 0) return <Fragment key={i}>{lines}</Fragment>;
		return accent ? accent(lines, i) : <span key={i} className="text-pink-500">{lines}</span>;
	});
}

/** Párrafos separados por una línea en blanco (para textos largos del CMS). */
export const paragraphs = (text: string) => text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
