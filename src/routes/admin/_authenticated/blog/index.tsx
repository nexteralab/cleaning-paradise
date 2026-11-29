import { createFileRoute } from "@tanstack/react-router";
import { Main } from "@/admin/components/layout/main";
import { PermissionGuard } from "@/admin/components/permissions/permission-guard";
import BlogPage from "@/admin/features/content/blog";

export const Route = createFileRoute("/admin/_authenticated/blog/")({
	staticData: { crumb: "Blog" },
	head: () => ({ meta: [{ title: "Blog · Cleaning Paradise CMS" }] }),
	component: () => (
		<Main>
			<PermissionGuard permission={{ content: ["view"] }}>
				<BlogPage />
			</PermissionGuard>
		</Main>
	),
});
