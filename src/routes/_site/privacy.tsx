import { createFileRoute } from "@tanstack/react-router";
import { PageBlocks } from "@/features/site/blocks/page-blocks";
import { loadPageContent } from "@/features/site/site-cms";
import { defaultBlocks } from "@/lib/page-blocks";
import { seo, siteCms } from "@/lib/seo";
import { STATIC_PAGES } from "@/lib/site-pages";

export const Route = createFileRoute("/_site/privacy")({
	loader: () => loadPageContent("/privacy"),
	head: ({ match }) => seo({ ...STATIC_PAGES["/privacy"], path: "/privacy", cms: siteCms(match) }),
	component: PrivacyPage,
});

// CMS › Pages › Privacy › Edit page. Sin ediciones = el texto de siempre.
function PrivacyPage() {
	const { blocks, faqs } = Route.useLoaderData();
	return (
		<article className="pb-24">
			<PageBlocks blocks={blocks ?? defaultBlocks("/privacy")} data={{ faqs }} />
		</article>
	);
}
