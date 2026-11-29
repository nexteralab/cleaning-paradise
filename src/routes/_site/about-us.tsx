import { createFileRoute } from "@tanstack/react-router";
import { PageBlocks } from "@/features/site/blocks/page-blocks";
import { loadPageContent } from "@/features/site/site-cms";
import { defaultBlocks } from "@/lib/page-blocks";
import { seo, siteCms } from "@/lib/seo";
import { STATIC_PAGES } from "@/lib/site-pages";

export const Route = createFileRoute("/_site/about-us")({
	loader: () => loadPageContent("/about-us"),
	head: ({ match }) => seo({ ...STATIC_PAGES["/about-us"], path: "/about-us", cms: siteCms(match) }),
	component: AboutPage,
});

// CMS › Pages › Edit page. Sin ediciones = el diseño de siempre.
function AboutPage() {
	const { blocks, faqs } = Route.useLoaderData();
	return (
		<div className="relative w-full overflow-x-clip bg-white text-ink-800">
			<PageBlocks blocks={blocks ?? defaultBlocks("/about-us")} data={{ faqs }} />
		</div>
	);
}
