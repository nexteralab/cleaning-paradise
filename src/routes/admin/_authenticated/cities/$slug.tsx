import { createFileRoute } from "@tanstack/react-router";
import { Main } from "@/admin/components/layout/main";
import { PermissionGuard } from "@/admin/components/permissions/permission-guard";
import CityDetailPage from "@/admin/features/content/cities/detail";

export const Route = createFileRoute("/admin/_authenticated/cities/$slug")({
	staticData: { crumb: "Edit city" },
	head: () => ({ meta: [{ title: "Edit city · Cleaning Paradise CMS" }] }),
	component: RouteComponent,
});

function RouteComponent() {
	const { slug } = Route.useParams();
	return (
		<Main>
			<PermissionGuard permission={{ content: ["view"] }}>
				<CityDetailPage key={slug} slug={slug} />
			</PermissionGuard>
		</Main>
	);
}
