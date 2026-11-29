import { createFileRoute } from "@tanstack/react-router";
import { Main } from "@/admin/components/layout/main";
import { PermissionGuard } from "@/admin/components/permissions/permission-guard";
import PagesSeoPage from "@/admin/features/content/pages";

export const Route = createFileRoute("/admin/_authenticated/pages/")({
	staticData: { crumb: "Pages" },
	head: () => ({ meta: [{ title: "Pages · Cleaning Paradise CMS" }] }),
	component: () => (
		<Main>
			<PermissionGuard permission={{ content: ["view"] }}>
				<PagesSeoPage />
			</PermissionGuard>
		</Main>
	),
});
