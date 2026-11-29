import { createFileRoute, redirect } from "@tanstack/react-router";
import SignInPage from "@/admin/features/auth/sign-in";
import { getAdminContext } from "@/server/session";

export const Route = createFileRoute("/admin/login")({
	// Con sesión válida, el login no tiene sentido: directo al panel.
	beforeLoad: async () => {
		if (await getAdminContext()) throw redirect({ to: "/admin" });
	},
	head: () => ({ meta: [{ title: "Sign in · Cleaning Paradise CMS" }] }),
	component: SignInPage,
});
