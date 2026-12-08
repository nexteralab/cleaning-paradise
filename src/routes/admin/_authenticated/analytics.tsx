import { createFileRoute } from "@tanstack/react-router";
import { Main } from "@/admin/components/layout/main";
import { PermissionGuard } from "@/admin/components/permissions/permission-guard";
import AnalyticsPage from "@/admin/features/analytics";
import { reportQuery } from "@/lib/site-analytics";

export const Route = createFileRoute("/admin/_authenticated/analytics")({
	// Rango y filtros en la URL: el reporte se puede guardar o compartir tal cual.
	// String(): el router convierte "2026" o "true" en número/booleano al leer la URL.
	validateSearch: (s: Record<string, unknown>) => reportQuery.parse(Object.fromEntries(Object.entries(s).map(([k, v]) => [k, v == null ? v : String(v)]))),
	staticData: { crumb: "Analytics" },
	head: () => ({ meta: [{ title: "Analytics · Cleaning Paradise CMS" }] }),
	component: AnalyticsRoute,
});

function AnalyticsRoute() {
	const search = Route.useSearch();
	return (
		<Main>
			<PermissionGuard permission={{ analytics: ["view"] }}>
				<AnalyticsPage search={search} />
			</PermissionGuard>
		</Main>
	);
}
