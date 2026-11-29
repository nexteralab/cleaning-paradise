import { createFileRoute } from "@tanstack/react-router";
import { Main } from "@/admin/components/layout/main";
import { PermissionGuard } from "@/admin/components/permissions/permission-guard";
import PageEditor from "@/admin/features/content/pages/editor";

// La ruta de la página va en ?path= porque tiene barras (/locations/seattle).
export const Route = createFileRoute("/admin/_authenticated/pages/edit")({
	validateSearch: (s: Record<string, unknown>): { path: string } => ({
		path: typeof s.path === "string" && s.path.startsWith("/") ? s.path : "/",
	}),
	staticData: { crumb: "Edit page" },
	head: () => ({ meta: [{ title: "Edit page · Cleaning Paradise CMS" }] }),
	component: RouteComponent,
});

function RouteComponent() {
	const { path } = Route.useSearch();
	return (
		<Main>
			<PermissionGuard permission={{ content: ["view"] }}>
				<PageEditor key={path} path={path} />
			</PermissionGuard>
		</Main>
	);
}
