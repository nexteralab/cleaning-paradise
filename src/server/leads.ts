import { and, desc, eq, sql } from "drizzle-orm";
import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { z } from "zod";
import { SMS_CONSENT_VERSION } from "@/lib/sms-consent";
import { db, schema } from "./db";
import { body, need, type AdminVars } from "./http";

const { leads } = schema;

// ---------- /api/admin/leads ----------
export const adminLeads = new Hono<AdminVars>();

adminLeads.get("/", need({ leads: ["view"] }), async (c) =>
	c.json(await db().select().from(leads).orderBy(desc(leads.createdAt)).limit(2000)),
);

adminLeads.patch("/:id", need({ leads: ["edit"] }), async (c) => {
	const { status } = await body(c, z.object({ status: z.enum(schema.LEAD_STATUSES) }));
	const [row] = await db().update(leads).set({ status }).where(eq(leads.id, Number(c.req.param("id")))).returning();
	if (!row) throw new HTTPException(404, { message: "Lead not found" });
	return c.json(row);
});

// Consentimiento SMS verbal (guion de /terms#sms-consent). Solo leads con teléfono y
// sin consentimiento previo: nunca se pisa un registro existente.
adminLeads.post("/:id/sms-consent", need({ leads: ["edit"] }), async (c) => {
	const { method } = await body(c, z.object({ method: z.enum(["phone", "in-person"]) }));
	const [row] = await db()
		.update(leads)
		.set({
			smsConsent: true,
			smsConsentVersion: SMS_CONSENT_VERSION,
			smsConsentMethod: method,
			smsConsentAt: new Date().toISOString().replace(/\.\d+Z$/, "Z"),
			smsConsentBy: c.var.userId,
		})
		.where(and(eq(leads.id, Number(c.req.param("id"))), eq(leads.smsConsent, false), sql`trim(coalesce(${leads.phone}, '')) != ''`))
		.returning();
	if (!row) throw new HTTPException(409, { message: "Lead has no phone or already consented" });
	return c.json(row);
});

adminLeads.delete("/:id", need({ leads: ["delete"] }), async (c) => {
	await db().delete(leads).where(eq(leads.id, Number(c.req.param("id"))));
	return c.json({ ok: true });
});
