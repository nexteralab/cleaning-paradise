import { createFileRoute, redirect } from "@tanstack/react-router";
import { AuthenticatedLayout } from "@/admin/components/layout/authenticated-layout";
import { getAdminContext } from "@/server/session";

// ÚNICO guard del panel: corre en SSR y en cada navegación del cliente, y valida la
// sesión contra la DB (no solo que exista la cookie). /api/admin/* repite el chequeo.
export const Route = createFileRoute("/admin/_authenticated")({
	beforeLoad: async () => {
		const ctx = await getAdminContext();
		if (!ctx) throw redirect({ to: "/admin/login" });
		return ctx;
	},
	component: RouteComponent,
});

function RouteComponent() {
	const { user, sidebarOpen } = Route.useRouteContext();
	return <AuthenticatedLayout user={user} defaultOpen={sidebarOpen} />;
}
