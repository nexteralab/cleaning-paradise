import { createFileRoute } from "@tanstack/react-router";
import { Main } from "@/admin/components/layout/main";
import { PermissionGuard } from "@/admin/components/permissions/permission-guard";
import NotificationsPage from "@/admin/features/notifications";

export const Route = createFileRoute("/admin/_authenticated/notifications")({
	staticData: { crumb: "Notifications" },
	head: () => ({ meta: [{ title: "Notifications · Cleaning Paradise CMS" }] }),
	component: () => (
		<Main>
			<PermissionGuard permission={{ team: ["manage"] }}>
				<NotificationsPage />
			</PermissionGuard>
		</Main>
	),
});
