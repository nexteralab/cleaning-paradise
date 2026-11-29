import { createFileRoute } from "@tanstack/react-router";
import { PageBlocks } from "@/features/site/blocks/page-blocks";
import { loadPageContent } from "@/features/site/site-cms";
import { defaultBlocks } from "@/lib/page-blocks";
import { seo, siteCms } from "@/lib/seo";
import { STATIC_PAGES } from "@/lib/site-pages";

export const Route = createFileRoute("/_site/contact")({
	loader: () => loadPageContent("/contact"),
	head: ({ match }) => seo({ ...STATIC_PAGES["/contact"], path: "/contact", cms: siteCms(match) }),
	component: ContactPage,
});

// CMS › Pages › Edit page. Sin ediciones = el diseño de siempre.
function ContactPage() {
	const { blocks, faqs } = Route.useLoaderData();
	return (
		<div className="relative w-full overflow-x-clip">
			<PageBlocks blocks={blocks ?? defaultBlocks("/contact")} data={{ faqs }} />
		</div>
	);
}
