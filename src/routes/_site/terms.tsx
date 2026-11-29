import { createFileRoute } from "@tanstack/react-router";
import { PageBlocks } from "@/features/site/blocks/page-blocks";
import { loadPageContent } from "@/features/site/site-cms";
import { defaultBlocks } from "@/lib/page-blocks";
import { seo, siteCms } from "@/lib/seo";
import { STATIC_PAGES } from "@/lib/site-pages";

export const Route = createFileRoute("/_site/terms")({
	loader: () => loadPageContent("/terms"),
	head: ({ match }) => seo({ ...STATIC_PAGES["/terms"], path: "/terms", cms: siteCms(match) }),
	component: TermsPage,
});

// CMS › Pages › Terms › Edit page. Sin ediciones = el texto de siempre.
function TermsPage() {
	const { blocks, faqs } = Route.useLoaderData();
	return (
		<article className="pb-24">
			<PageBlocks blocks={blocks ?? defaultBlocks("/terms")} data={{ faqs }} />
		</article>
	);
}
