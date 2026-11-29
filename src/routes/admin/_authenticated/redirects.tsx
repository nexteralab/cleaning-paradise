import { createFileRoute } from "@tanstack/react-router";
import { Main } from "@/admin/components/layout/main";
import { PermissionGuard } from "@/admin/components/permissions/permission-guard";
import RedirectsPage from "@/admin/features/content/redirects";

export const Route = createFileRoute("/admin/_authenticated/redirects")({
	staticData: { crumb: "Redirects" },
	head: () => ({ meta: [{ title: "Redirects · Cleaning Paradise CMS" }] }),
	component: () => (
		<Main>
			<PermissionGuard permission={{ content: ["view"] }}>
				<RedirectsPage />
			</PermissionGuard>
		</Main>
	),
});
