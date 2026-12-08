// Public entry point: given a lead, send the business notification and the
// customer confirmation using the template that matches the lead's source.
// Both sends are independent — one failing never blocks the other, and neither
// throws (lead capture already succeeded before this runs).
import { templateFor } from "./templates";
import { sendEmail } from "./send";
import type { Lead } from "./types";
import { notificationsInput } from "@/lib/content";

export type { Lead, LeadSource } from "./types";

/**
 * A quién avisar de un lead: lo guardado en CMS › Notifications; si no hay nada
 * (o la base falla), LEAD_NOTIFY_TO del Worker, que también acepta varios separados por coma.
 */
export async function leadRecipients(env: CloudflareEnv): Promise<string[]> {
	try {
		const row = await env.DB.prepare("SELECT value FROM settings WHERE key = 'notifications'").first<{ value: string }>();
		const saved = row && notificationsInput.safeParse(JSON.parse(row.value));
		if (saved?.success) return saved.data.leadTo;
	} catch (e) {
		console.error("[email] reading notifications setting", e);
	}
	return (env.LEAD_NOTIFY_TO ?? "").split(",").map((s) => s.trim()).filter(Boolean);
}

export async function sendLeadEmails(env: CloudflareEnv, lead: Lead, leadId: number): Promise<void> {
	const template = templateFor(lead.source);
	const notifyTo = await leadRecipients(env);

	const jobs: Promise<boolean>[] = [];

	// Business notification — reply-to the customer so a reply reaches them.
	if (notifyTo.length) {
		const notify = template.notify(lead);
		jobs.push(sendEmail(env, { to: notifyTo, replyTo: lead.email, idempotencyKey: `lead-${leadId}-notify`, ...notify }));
	} else {
		console.warn("[email] no lead recipients (CMS › Notifications or LEAD_NOTIFY_TO) — skipping business notification");
	}

	// Customer confirmation.
	if (lead.email) {
		const confirm = template.confirm(lead);
		jobs.push(sendEmail(env, { to: lead.email, idempotencyKey: `lead-${leadId}-confirm`, ...confirm }));
	}

	await Promise.allSettled(jobs);
}
