import { createFileRoute } from "@tanstack/react-router";
import { Main } from "@/admin/components/layout/main";
import { PermissionGuard } from "@/admin/components/permissions/permission-guard";
import TeamPage from "@/admin/features/team";

export const Route = createFileRoute("/admin/_authenticated/team")({
	staticData: { crumb: "Team" },
	head: () => ({ meta: [{ title: "Team · Cleaning Paradise CMS" }] }),
	component: () => (
		<Main>
			<PermissionGuard permission={{ team: ["manage"] }}>
				<TeamPage />
			</PermissionGuard>
		</Main>
	),
});
