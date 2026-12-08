import { trackSiteLead } from "@/features/site/tracker";

// Envío de formulario confirmado por el server (res.ok). GA4 no ve form_submit solo:
// los forms se mandan con fetch + preventDefault. Marcar generate_lead como key event en GA4.
export function trackLead(source: string) {
	(window as { gtag?: (...a: unknown[]) => void }).gtag?.("event", "generate_lead", { form_source: source });
	trackSiteLead(source); // CMS › Analytics

}
