import { createFileRoute } from "@tanstack/react-router";
import { Main } from "@/admin/components/layout/main";
import { PermissionGuard } from "@/admin/components/permissions/permission-guard";
import MediaPage from "@/admin/features/content/media";

export const Route = createFileRoute("/admin/_authenticated/media")({
	staticData: { crumb: "Media" },
	head: () => ({ meta: [{ title: "Media · Cleaning Paradise CMS" }] }),
	component: () => (
		<Main>
			<PermissionGuard permission={{ content: ["view"] }}>
				<MediaPage />
			</PermissionGuard>
		</Main>
	),
});
