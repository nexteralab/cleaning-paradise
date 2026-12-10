import { HeadContent, Link, Outlet, Scripts, createRootRoute } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import appCss from "@/styles.css?url";
// Fuentes del hero (H1 en Lora, texto y form en Poppins 400/600). Precargadas para que
// lleguen antes del primer pintado: si llegan tarde, el swap mueve el hero (CLS).
import loraUrl from "@fontsource-variable/lora/files/lora-latin-wght-normal.woff2?url";
import poppins400Url from "@fontsource/poppins/files/poppins-latin-400-normal.woff2?url";
import poppins600Url from "@fontsource/poppins/files/poppins-latin-600-normal.woff2?url";
import { SITE as SITE_URL } from "@/lib/schema";
import { notFoundHead, seo } from "@/lib/seo";
import { SiteShell } from "@/features/site/SiteShell";

// Documento HTML compartido por el sitio (layout _site) y el admin. El chrome
// público, el JSON-LD del negocio y los analytics viven en src/routes/_site.tsx.

const TITLE = "Cleaning Paradise | House Cleaning & Maid Service in Greater Seattle";
const DESCRIPTION =
	"Professional residential and commercial cleaning based in Lynnwood, WA — serving Seattle and King & Snohomish County. Your home, perfectly clean.";
const OG_IMAGE = `${SITE_URL}/img/og.jpg`;

export const Route = createRootRoute({
	head: ({ match }) => {
		// Sin notFoundComponent en las rutas hijas, todo 404 (URL sin ruta o notFound()
		// de un loader) cae en el root, y router-core lo marca en `match`, no en `matches`.
		const base = match.globalNotFound ? notFoundHead() : seo({ title: TITLE, description: DESCRIPTION });
		return {
			meta: [
				{ charSet: "utf-8" },
				{ name: "viewport", content: "width=device-width, initial-scale=1" },
				...base.meta,
				{ property: "og:type", content: "website" },
				{ property: "og:site_name", content: "Cleaning Paradise" },
				{ property: "og:image", content: OG_IMAGE },
				{ property: "og:image:width", content: "1200" },
				{ property: "og:image:height", content: "630" },
				{ property: "og:image:alt", content: "Cleaning Paradise house cleaning team" },
				{ name: "twitter:card", content: "summary_large_image" },
				{ name: "twitter:image", content: OG_IMAGE },
			],
			links: [
				...[loraUrl, poppins400Url, poppins600Url].map((href) => ({ rel: "preload", href, as: "font", type: "font/woff2", crossOrigin: "anonymous" as const })),
				{ rel: "stylesheet", href: appCss },
				{ rel: "icon", href: "/favicon.ico", sizes: "16x16 32x32 48x48" },
				{ rel: "icon", href: "/favicon.png", type: "image/png", sizes: "64x64" },
				{ rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
				{ rel: "manifest", href: "/site.webmanifest" },
			],
		};
	},
	component: RootDocument,
	notFoundComponent: NotFound,
});

function RootDocument() {
	return (
		<html lang="en">
			<head>
				<HeadContent />
				{/* Sin JS, motion deja el estado `initial` (opacity:0 + translate + blur) como
				    inline style → contenido invisible. Esto lo fuerza a visible para SEO/no-JS. */}
				<noscript>
					<style>{`
						[style*="opacity: 0"],[style*="opacity:0"]{opacity:1!important}
						[style*="transform"][style*="translate"],[style*="transform"][style*="scale"],[style*="transform"][style*="matrix"]{transform:none!important}
						[style*="filter"][style*="blur"]{filter:none!important}
					`}</style>
				</noscript>
			</head>
			<body className="antialiased">
				<Outlet />
				<Scripts />
			</body>
		</html>
	);
}

// Antes src/app/not-found.tsx. Título y noindex los pone head() del root.
const links = [
	{ label: "Home", href: "/" },
	{ label: "Services", href: "/cleaning-services-in-wa" },
	{ label: "Locations", href: "/locations" },
	{ label: "Get a free quote", href: "/contact" },
];

function NotFound() {
	return (
		<SiteShell>
		<section className="flex min-h-[70vh] items-center justify-center bg-white px-6 py-24">
			<div className="max-w-[560px] text-center">
				<div className="mb-4 text-[13px] font-bold tracking-[0.12em] text-pink-500 uppercase">
					404 — Page not found
				</div>
				<h1 className="mb-4 font-heading text-[clamp(34px,5vw,56px)] leading-[1.1] font-normal tracking-[-0.02em] text-ink-900">
					This page took the day off
				</h1>
				<p className="mx-auto mb-9 max-w-[440px] text-[15.5px] leading-[1.7] text-ink-600">
					The page you&apos;re looking for doesn&apos;t exist or has moved. Let&apos;s get you back to
					a spotless start.
				</p>
				<div className="flex flex-wrap items-center justify-center gap-3">
					{links.map((l, i) => (
						<Link
							key={l.href}
							to={l.href}
							className={`inline-flex items-center gap-2 rounded-full px-[22px] py-3 text-[14px] font-semibold no-underline transition-colors ${
								i === links.length - 1
									? "bg-pink-500 text-white hover:bg-pink-600"
									: "bg-ink-50 text-ink-800 hover:bg-ink-100"
							}`}
						>
							{l.label}
							{i === links.length - 1 && <ArrowRight size={15} />}
						</Link>
					))}
				</div>
			</div>
		</section>
		</SiteShell>
	);
}
