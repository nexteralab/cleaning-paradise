import { createFileRoute } from "@tanstack/react-router";
import { Main } from "@/admin/components/layout/main";
import { PermissionGuard } from "@/admin/components/permissions/permission-guard";
import BusinessPage from "@/admin/features/content/business";

export const Route = createFileRoute("/admin/_authenticated/business")({
	staticData: { crumb: "Business info" },
	head: () => ({ meta: [{ title: "Business info · Cleaning Paradise CMS" }] }),
	component: () => (
		<Main>
			<PermissionGuard permission={{ content: ["view"] }}>
				<BusinessPage />
			</PermissionGuard>
		</Main>
	),
});
