import { waitUntil } from "cloudflare:workers";
import { Hono } from "hono";
import { z } from "zod";
import { env } from "@/lib/env";
import { sendLeadEmails, type Lead } from "@/lib/email";
import { SMS_CONSENT_VERSION } from "@/lib/sms-consent";

// POST /api/contact — público: los formularios del home, contacto, servicios y el chatbot
// crean un lead y disparan dos correos (aviso al negocio + confirmación al cliente).
//
// Cada request escribe una fila Y manda un correo a la dirección que el que llama escribió:
// sin cuidado es un relay de spam. Por eso, en orden:
//   1. rate limit por IP (binding LEAD_LIMITER, 5/min)
//   2. honeypot: el campo oculto "website" solo lo llenan los bots → "ok" sin guardar ni enviar
//   3. Turnstile: token verificado con Cloudflare (action = source, hostname permitido) → 403 si no
//   4. validación (email real, largos máximos, source conocido)
//   5. dedupe: mismo email + formulario en 2 min (doble clic, reintento) → no hay lead ni correos nuevos
//   6. los correos salen en segundo plano (waitUntil): la respuesta no espera a Resend y un
//      fallo de correo nunca pierde el lead (ya está guardado).

const SOURCES = ["contact", "home-hero", "service-quote", "chatbot"] as const;
const opt = (max: number) =>
	z
		.string()
		.trim()
		.max(max)
		.nullish() // los formularios mandan null en campos vacíos (FormData.get)
		.transform((v) => v || null);

const leadInput = z.object({
	firstName: z.string().trim().min(1, "first name is required").max(80),
	lastName: opt(80),
	email: z.email("a valid email is required").trim().toLowerCase().max(254),
	phone: opt(40),
	street: opt(200),
	unit: opt(40),
	city: opt(80),
	zip: opt(20),
	services: z.array(z.string().trim().max(80)).max(10).nullish().transform((v) => v ?? []),
	service: opt(80),
	date: opt(40),
	time: opt(40),
	frequency: opt(60),
	sqft: opt(20),
	pets: opt(200),
	notes: opt(4000),
	promo: z.boolean().nullish().transform(Boolean),
	source: z.enum(SOURCES).nullish().transform((v) => v ?? "contact"),
	smsConsent: z.boolean().nullish().transform(Boolean),
	/** Honeypot: input oculto en los formularios. Una persona no lo ve ni lo llena. */
	website: z.string().nullish(),
	/** Token de Cloudflare Turnstile (src/components/Turnstile.tsx). */
	turnstile: z.string().max(2048).nullish(),
});

// Falla cerrado: sin secret, sin token o con siteverify caído no hay lead (el form muestra el teléfono).
async function isHuman(token: string | null | undefined, action: string, ip: string): Promise<boolean> {
	const hostnames = (env.TURNSTILE_HOSTNAMES ?? "").split(",").map((h) => h.trim()).filter(Boolean);
	if (!token || !env.TURNSTILE_SECRET || !hostnames.length) return false;
	try {
		const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
			method: "POST",
			body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token, remoteip: ip }),
			signal: AbortSignal.timeout(10_000),
		});
		if (!r.ok) return false;
		const v = await r.json<{ success: boolean; action?: string; hostname?: string }>();
		return v.success && v.action === action && hostnames.includes(v.hostname ?? "");
	} catch (e) {
		console.error("[contact] siteverify", e);
		return false;
	}
}

export const contact = new Hono();

contact.post("/", async (c) => {
	const ip = c.req.header("CF-Connecting-IP") ?? "unknown";
	// ponytail: optional chaining para que el dev sin el binding siga funcionando.
	const allowed = (await env.LEAD_LIMITER?.limit({ key: ip }))?.success ?? true;
	if (!allowed) return c.json({ error: "too many requests" }, 429, { "Retry-After": "60" });

	const parsed = leadInput.safeParse(await c.req.json().catch(() => null));
	if (!parsed.success) return c.json({ error: parsed.error.issues[0]?.message ?? "invalid body" }, 400);
	const d = parsed.data;

	// Bot: se le responde como si hubiera funcionado (así no aprende a esquivarlo).
	if (d.website?.trim()) return c.json({ ok: true });

	if (!(await isHuman(d.turnstile, d.source, ip))) return c.json({ error: "verification failed" }, 403);

	// Doble envío / reintento: el lead ya existe y sus correos ya salieron.
	const recent = await env.DB.prepare(
		`SELECT id FROM leads WHERE email = ? AND source = ? AND created_at >= strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-2 minutes') LIMIT 1`,
	)
		.bind(d.email, d.source)
		.first<{ id: number }>();
	if (recent) return c.json({ ok: true });

	// Sin teléfono no hay a dónde enviar SMS: el opt-in solo cuenta si viene con número.
	const smsConsent = d.smsConsent && !!d.phone;
	const services = d.services.length ? d.services : d.service ? [d.service] : [];

	const row = {
		first_name: d.firstName,
		last_name: d.lastName,
		email: d.email,
		phone: d.phone,
		street: d.street,
		unit: d.unit,
		city: d.city,
		zip: d.zip,
		services: JSON.stringify(services),
		service: d.service,
		date: d.date,
		time: d.time,
		frequency: d.frequency,
		sqft: d.sqft,
		pets: d.pets,
		notes: d.notes,
		promo: d.promo ? 1 : 0,
		source: d.source,
		sms_consent: smsConsent ? 1 : 0,
		// La versión la fija el servidor (no el cliente): es el texto que este deploy muestra.
		sms_consent_version: smsConsent ? SMS_CONSENT_VERSION : null,
		sms_consent_method: smsConsent ? "web" : null,
		sms_consent_at: smsConsent ? new Date().toISOString().replace(/\.\d+Z$/, "Z") : null,
	};
	const cols = Object.keys(row);
	let leadId: number;
	try {
		const saved = await env.DB.prepare(`INSERT INTO leads (${cols.join(", ")}) VALUES (${cols.map(() => "?").join(", ")}) RETURNING id`)
			.bind(...Object.values(row))
			.first<{ id: number }>();
		leadId = saved!.id;
	} catch (e) {
		console.error("[contact] insert", e);
		return c.json({ error: "could not save lead" }, 502);
	}

	const lead: Lead = { ...d, services, smsConsent };
	waitUntil(sendLeadEmails(env, lead, leadId));
	return c.json({ ok: true });
});
