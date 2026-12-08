import { createFileRoute } from "@tanstack/react-router";
import { Main } from "@/admin/components/layout/main";
import { PermissionGuard } from "@/admin/components/permissions/permission-guard";
import CitiesPage from "@/admin/features/content/cities";

export const Route = createFileRoute("/admin/_authenticated/cities/")({
	staticData: { crumb: "Cities" },
	head: () => ({ meta: [{ title: "Cities · Cleaning Paradise CMS" }] }),
	component: () => (
		<Main>
			<PermissionGuard permission={{ content: ["view"] }}>
				<CitiesPage />
			</PermissionGuard>
		</Main>
	),
});
