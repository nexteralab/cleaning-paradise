import { Hono } from "hono";
import { cors } from "hono/cors";
import { csrf } from "hono/csrf";
import { HTTPException } from "hono/http-exception";
import { secureHeaders } from "hono/secure-headers";
import { timingSafeEqual } from "hono/utils/buffer";
import { z } from "zod";
import { env } from "@/lib/env";
import { isStaffRole } from "@/admin/lib/permissions";
import { auth } from "./auth";
import { contact } from "./contact";
import { db, schema } from "./db";
import { body, type AdminVars } from "./http";
import { adminContent } from "./admin-content";
import { adminLeads } from "./leads";
import { collect } from "./analytics/collect";
import { adminAnalytics } from "./analytics/report";
import { accessLogRoutes, invite, team } from "./team";

// Todo /api/* (lo enruta src/server.ts). SOLO servidor.
const app = new Hono<AdminVars>().basePath("/api");

// La API es de mismo origen (un Worker sirve sitio y API): CORS solo responde a
// APP_URL y csrf bloquea posts de formularios de otros sitios.
app.use("*", secureHeaders(), cors({ origin: env.APP_URL, credentials: true }), csrf({ origin: env.APP_URL }));

app.onError((err, c) => {
	if (err instanceof HTTPException) return c.json({ error: err.message || "Request failed" }, err.status);
	console.error(err);
	return c.json({ error: "Internal error" }, 500);
});
app.notFound((c) => c.json({ error: "Not found" }, 404));

// ---------- público ----------
app.route("/contact", contact);
app.route("/invite", invite);
app.route("/e", collect); // CMS › Analytics: eventos del sitio

// ---------- auth ----------
app.on(["GET", "POST"], "/auth/*", (c) => auth.handler(c.req.raw));

// Alta del primer admin, una sola vez: requiere ADMIN_TOKEN y que no exista ningún usuario.
// Es una llamada a la API (no SQL) porque Better Auth hashea la contraseña.
app.post("/setup", async (c) => {
	const token = c.req.header("authorization")?.replace(/^Bearer /, "") ?? "";
	if (!env.ADMIN_TOKEN || !(await timingSafeEqual(token, env.ADMIN_TOKEN))) throw new HTTPException(401, { message: "Unauthorized" });
	const b = await body(c, z.object({ name: z.string().min(1), email: z.email(), password: z.string().min(12) }));
	if (await db().$count(schema.user)) return c.json({ error: "Already set up" }, 409);
	const { user } = await auth.api.createUser({ body: { ...b, role: "admin" } });
	return c.json({ id: user.id, email: user.email }, 201);
});

// ---------- admin (CMS) ----------
// Cualquier rol del staff entra; cada ruta valida su permiso con need(...).
app.use("/admin/*", async (c, next) => {
	const s = await auth.api.getSession({ headers: c.req.raw.headers });
	if (!s || !isStaffRole(s.user.role) || s.user.banned) throw new HTTPException(401, { message: "Unauthorized" });
	c.set("actor", s.user.email);
	c.set("userId", s.user.id);
	c.set("role", s.user.role);
	await next();
});
app.route("/admin/team", team);
app.route("/admin/access-log", accessLogRoutes);
app.route("/admin/leads", adminLeads);
app.route("/admin/content", adminContent);
app.route("/admin/analytics", adminAnalytics);

export default app;
