import { createFileRoute } from "@tanstack/react-router";
import { Main } from "@/admin/components/layout/main";
import { PermissionGuard } from "@/admin/components/permissions/permission-guard";
import LeadsPage from "@/admin/features/leads";

export const Route = createFileRoute("/admin/_authenticated/")({
	staticData: { crumb: "Leads" },
	head: () => ({ meta: [{ title: "Leads · Cleaning Paradise CMS" }] }),
	component: () => (
		<Main>
			<PermissionGuard permission={{ leads: ["view"] }}>
				<LeadsPage />
			</PermissionGuard>
		</Main>
	),
});
