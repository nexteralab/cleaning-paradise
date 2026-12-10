import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import MusicPlayer from "@/components/MusicPlayer";
import ChatBot from "@/components/chatbot/ChatBot";
import { locations } from "@/features/locations/locations-data";
import { businessJsonLd } from "@/lib/business-ld";
import type { Business } from "@/lib/content";

// Analytics solo en el sitio público: el admin no debe contar como tráfico.
// ponytail: scripts crudos en <head> (no inyectados en cliente) para que el
// verificador de GA4, que no ejecuta JS, los vea.
/** Analytics + JSON-LD del negocio (CMS › Business info). */
export const siteScripts = (business: Business) => [
	{ src: "https://www.googletagmanager.com/gtag/js?id=G-K92THXSRRF", async: true },
	{
		children: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-K92THXSRRF');` +
			// Un listener para todos los tel: (navbar, footer, CMS…). Mide intención, no llamadas completadas.
			`document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="tel:"]');if(a)gtag('event','phone_click',{link_url:a.href})});`,
	},
	// GTM (snippet oficial, comparte dataLayer con GA4) + Overtracking. Se inyectan tras el
	// `load` para que no compitan con el hero y la hidratación (TBT/LCP en móvil).
	// ponytail: una visita que se va antes del load no llega a GTM; GA4 (arriba) sí la cuenta.
	{
		children: `addEventListener('load',function(){setTimeout(function(){` +
			`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-NQ4PHPBP');` +
			`!function(w,d,s,u){var t=d.createElement(s);t.async=1;t.src=u;var f=d.getElementsByTagName(s)[0];f.parentNode.insertBefore(t,f);}(window,document,'script','https://cdn.overtracking.com/t/t4aa8d646ec84c656/');` +
			`},0)});`,
	},
	{
		type: "application/ld+json",
		children: JSON.stringify(businessJsonLd(business, Object.values(locations).map((l) => l.name))).replace(/</g, "\\u003c"),
	},
];

/** Chrome del sitio público. Lo usan el layout _site y la 404 global del root. */
export function SiteShell({ children }: { children: React.ReactNode }) {
	return (
		<>
			<a
				href="#main"
				className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[10000] focus:rounded-lg focus:bg-ink-900 focus:px-4 focus:py-2 focus:text-white"
			>
				Skip to content
			</a>
			<Navbar />
			<main id="main">{children}</main>
			<Footer />
			<MusicPlayer />
			<ChatBot />
		</>
	);
}
