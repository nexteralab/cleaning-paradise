import { createServerFn } from "@tanstack/react-start";
import { getCookie, getRequestHeaders } from "@tanstack/react-start/server";
import { isStaffRole } from "@/admin/lib/permissions";
import { auth } from "./auth";

// Guard SSR del CMS (beforeLoad de /admin/_authenticated). /api/admin/* aplica la
// misma regla en cada request (src/server/api.ts). SOLO servidor: no importar
// auth-client aquí o el split de server functions arrastra cloudflare:workers al cliente.
export const getAdminContext = createServerFn().handler(async () => {
	const s = await auth.api.getSession({ headers: getRequestHeaders() });
	if (!s || !isStaffRole(s.user.role) || s.user.banned) return null;
	return {
		user: { id: s.user.id, name: s.user.name, email: s.user.email, role: s.user.role },
		sidebarOpen: getCookie("sidebar_state") !== "false",
	};
});
