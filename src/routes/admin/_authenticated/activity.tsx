import { createFileRoute } from "@tanstack/react-router";
import { Main } from "@/admin/components/layout/main";
import { PermissionGuard } from "@/admin/components/permissions/permission-guard";
import ActivityPage from "@/admin/features/content/activity";

export const Route = createFileRoute("/admin/_authenticated/activity")({
	staticData: { crumb: "Activity" },
	head: () => ({ meta: [{ title: "Activity · Cleaning Paradise CMS" }] }),
	component: () => (
		<Main>
			<PermissionGuard permission={{ content: ["view"] }}>
				<ActivityPage />
			</PermissionGuard>
		</Main>
	),
});
