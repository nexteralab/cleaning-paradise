import { createFileRoute } from "@tanstack/react-router";
import { Main } from "@/admin/components/layout/main";
import { PermissionGuard } from "@/admin/components/permissions/permission-guard";
import PostEditor from "@/admin/features/content/blog/editor";

export const Route = createFileRoute("/admin/_authenticated/blog/new")({
	staticData: { crumb: "New post" },
	head: () => ({ meta: [{ title: "New post · Cleaning Paradise CMS" }] }),
	component: () => (
		<Main>
			<PermissionGuard permission={{ content: ["view"] }}>
				<PostEditor />
			</PermissionGuard>
		</Main>
	),
});
