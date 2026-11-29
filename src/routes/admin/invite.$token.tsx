import { createFileRoute } from "@tanstack/react-router";
import AcceptInvitePage from "@/admin/features/auth/accept-invite";

export const Route = createFileRoute("/admin/invite/$token")({
	// El token va en la URL: que no se filtre como Referer a sitios externos.
	head: () => ({ meta: [{ title: "Set your password · Cleaning Paradise CMS" }, { name: "referrer", content: "no-referrer" }] }),
	component: () => <AcceptInvitePage token={Route.useParams().token} />,
});
