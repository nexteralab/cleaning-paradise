import { RichText } from "./RichText";

// Documento simple del CMS (páginas legales). Sin librería: bloques separados por una
// línea en blanco →
//   ## Título {#ancla}   subtítulo (el ancla es opcional; la usan los links /terms#sms)
//   - ítem               lista (cada línea con "- ")
//   > texto              cita
//   texto                párrafo
// Dentro de cada bloque: [links](...) y **negrita** (RichText).
export function SimpleMarkdown({ text, linkClassName }: { text: string; linkClassName?: string }) {
	return text
		.split(/\n\s*\n/)
		.map((b) => b.trim())
		.filter(Boolean)
		.map((b, i) => {
			if (b.startsWith("## ")) {
				const m = b.slice(3).match(/^(.*?)\s*(?:\{#([a-z0-9-]+)\})?$/s)!;
				return (
					<h2 key={i} id={m[2]} className={m[2] ? "scroll-mt-32" : undefined}>
						<RichText md={m[1]!} linkClassName={linkClassName} />
					</h2>
				);
			}
			const lines = b.split("\n");
			if (lines.every((l) => l.startsWith("- ")))
				return (
					<ul key={i} className="flex flex-col gap-3 [&_strong]:font-semibold [&_strong]:text-ink-900">
						{lines.map((l, j) => (
							<li key={j}>
								<RichText md={l.slice(2)} linkClassName={linkClassName} />
							</li>
						))}
					</ul>
				);
			if (b.startsWith("> "))
				return (
					<blockquote key={i} className="border-l-4 border-pink-200 pl-4 italic">
						<RichText md={lines.map((l) => l.replace(/^> ?/, "")).join(" ")} linkClassName={linkClassName} />
					</blockquote>
				);
			return (
				<p key={i}>
					<RichText md={lines.join(" ")} linkClassName={linkClassName} />
				</p>
			);
		});
}
