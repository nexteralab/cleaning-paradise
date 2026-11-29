import { createFileRoute } from "@tanstack/react-router";
import { Main } from "@/admin/components/layout/main";
import { PermissionGuard } from "@/admin/components/permissions/permission-guard";
import ReviewsPage from "@/admin/features/content/reviews";

export const Route = createFileRoute("/admin/_authenticated/reviews")({
	staticData: { crumb: "Reviews" },
	head: () => ({ meta: [{ title: "Reviews · Cleaning Paradise CMS" }] }),
	component: () => (
		<Main>
			<PermissionGuard permission={{ content: ["view"] }}>
				<ReviewsPage />
			</PermissionGuard>
		</Main>
	),
});
