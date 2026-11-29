import { createFileRoute } from "@tanstack/react-router";
import { Main } from "@/admin/components/layout/main";
import { PermissionGuard } from "@/admin/components/permissions/permission-guard";
import PostEditor from "@/admin/features/content/blog/editor";

export const Route = createFileRoute("/admin/_authenticated/blog/$postId")({
	staticData: { crumb: "Edit post" },
	head: () => ({ meta: [{ title: "Edit post · Cleaning Paradise CMS" }] }),
	component: () => (
		<Main>
			<PermissionGuard permission={{ content: ["view"] }}>
				<PostEditor postId={Route.useParams().postId} />
			</PermissionGuard>
		</Main>
	),
});
