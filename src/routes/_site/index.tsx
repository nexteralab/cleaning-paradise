import { createFileRoute } from "@tanstack/react-router";
import JsonLd from "@/components/JsonLd";
import { plainText } from "@/components/RichText";
import { PageBlocks } from "@/features/site/blocks/page-blocks";
import { loadPageContent } from "@/features/site/site-cms";
import { defaultBlocks } from "@/lib/page-blocks";
import { seo, siteCms } from "@/lib/seo";
import { STATIC_PAGES } from "@/lib/site-pages";

export const Route = createFileRoute("/_site/")({
	loader: () => loadPageContent("/"),
	head: ({ match }) => seo({ ...STATIC_PAGES["/"], path: "/", cms: siteCms(match) }),
	component: Home,
});

function Home() {
	const { blocks, faqs } = Route.useLoaderData();
	return (
		<div className="relative w-full overflow-x-clip bg-white text-ink-800">
			{faqs.length > 0 && (
				<JsonLd
					data={{
						"@context": "https://schema.org",
						"@type": "FAQPage",
						mainEntity: faqs.map((f) => ({
							"@type": "Question",
							name: f.q,
							acceptedAnswer: { "@type": "Answer", text: plainText(f.a) },
						})),
					}}
				/>
			)}
			{/* CMS › Pages › Home › Edit page. Sin ediciones = la composición del diseño. */}
			<PageBlocks blocks={blocks ?? defaultBlocks("/")} data={{ faqs }} />
		</div>
	);
}
