import { and, desc, eq, gt, isNull, max, sql } from "drizzle-orm";
import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { z } from "zod";
import { env } from "@/lib/env";
import { isStaffRole, STAFF_ROLES, type StaffRole } from "@/admin/lib/permissions";
import { sendEmail } from "@/lib/email/send";
import { resetPassword } from "@/lib/email/templates/resetPassword";
import { auth } from "./auth";
import { db, schema } from "./db";
import { body, need, type AdminVars } from "./http";

const { user, invitations, accessLog } = schema;
const INVITE_TTL_MS = 48 * 3_600_000;

const sha256 = async (s: string) =>
	Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))), (b) =>
		b.toString(16).padStart(2, "0"),
	).join("");

const randomToken = (bytes: number) =>
	btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(bytes))))
		.replace(/\+/g, "-")
		.replace(/\//g, "_")
		.replace(/=+$/, "");

/** Link nuevo de un solo uso para fijar contraseña; los anteriores sin usar dejan de servir. */
async function issueInvite(u: { id: string; name: string; email: string }, createdBy: string) {
	const token = randomToken(32);
	const now = new Date();
	const expiresAt = new Date(now.getTime() + INVITE_TTL_MS);
	await db().update(invitations).set({ usedAt: now }).where(and(eq(invitations.userId, u.id), isNull(invitations.usedAt)));
	await db().insert(invitations).values({ userId: u.id, tokenHash: await sha256(token), createdBy, createdAt: now, expiresAt });
	const link = `${env.APP_URL}/admin/invite/${token}`;
	const emailed = await sendEmail(env, { to: u.email, ...resetPassword(u.name, link) });
	// El link también vuelve al admin: si el email falla, lo puede copiar y mandar él.
	return { link, expiresAt: expiresAt.toISOString(), emailed };
}

async function validInvite(token: string) {
	const inv = await db().query.invitations.findFirst({
		where: and(eq(invitations.tokenHash, await sha256(token)), isNull(invitations.usedAt), gt(invitations.expiresAt, new Date())),
	});
	if (!inv) throw new HTTPException(400, { message: "This link is invalid or has expired. Ask an admin for a new one." });
	return inv;
}

const roleSchema = z.enum(STAFF_ROLES as [StaffRole, ...StaffRole[]]);

// ---------- /api/admin/team (solo admin) ----------
export const team = new Hono<AdminVars>();
team.use(need({ team: ["manage"] }));

team.get("/", async (c) => {
	const [users, lastSeen, pending] = await Promise.all([
		db()
			.select({ id: user.id, name: user.name, email: user.email, role: user.role, banned: user.banned, createdAt: user.createdAt })
			.from(user)
			.orderBy(user.name),
		db().select({ userId: accessLog.userId, at: max(accessLog.createdAt) }).from(accessLog).groupBy(accessLog.userId),
		db().select({ userId: invitations.userId, expiresAt: invitations.expiresAt }).from(invitations).where(isNull(invitations.usedAt)),
	]);
	const seen = new Map(lastSeen.map((r) => [r.userId, r.at]));
	const invite = new Map(pending.map((r) => [r.userId, r.expiresAt]));
	return c.json(
		users.map((u) => {
			const inv = invite.get(u.id);
			const status = u.banned ? "deactivated" : inv && !seen.get(u.id) ? (inv > new Date() ? "invited" : "invite_expired") : "active";
			return { ...u, banned: !!u.banned, status, lastSignInAt: seen.get(u.id) ?? null, isYou: u.id === c.var.userId };
		}),
	);
});

// Solo un admin (la agencia) da el rol admin o toca a otro admin. El owner gestiona su gente.
function assertCanAssign(c: { var: AdminVars["Variables"] }, role: StaffRole) {
	if (role === "admin" && c.var.role !== "admin") throw new HTTPException(403, { message: "Only an admin can grant the admin role" });
}
function assertCanManage(c: { var: AdminVars["Variables"] }, u: { role: string | null }) {
	if (u.role === "admin" && c.var.role !== "admin") throw new HTTPException(403, { message: "Only an admin can change another admin" });
}

team.post("/invite", async (c) => {
	const b = await body(c, z.object({ name: z.string().trim().min(1).max(80), email: z.email().toLowerCase(), role: roleSchema }));
	assertCanAssign(c, b.role);
	if (await db().query.user.findFirst({ where: eq(user.email, b.email) }))
		throw new HTTPException(409, { message: "Someone with that email is already on the team" });
	// Contraseña aleatoria que nadie conoce; el link de invitación fija la real.
	const { user: created } = await auth.api.createUser({
		body: { name: b.name, email: b.email, role: b.role, password: randomToken(24) },
		headers: c.req.raw.headers,
	});
	return c.json(await issueInvite(created, c.var.actor), 201);
});

async function target(c: { req: { param: (k: "id") => string }; var: AdminVars["Variables"] }, notSelf?: string) {
	const u = await db().query.user.findFirst({ where: eq(user.id, c.req.param("id")) });
	if (!u) throw new HTTPException(404, { message: "Team member not found" });
	if (notSelf && u.id === c.var.userId) throw new HTTPException(400, { message: notSelf });
	return u;
}
async function assertNotLastAdmin(u: { role: string | null }) {
	if (u.role !== "admin") return;
	const admins = await db().$count(user, and(eq(user.role, "admin"), sql`coalesce(${user.banned}, 0) = 0`));
	if (admins <= 1) throw new HTTPException(400, { message: "There must be at least one active admin" });
}

team.post("/:id/role", async (c) => {
	const { role } = await body(c, z.object({ role: roleSchema }));
	const u = await target(c, "You can't change your own role");
	assertCanAssign(c, role);
	assertCanManage(c, u);
	if (role !== "admin") await assertNotLastAdmin(u);
	await auth.api.setRole({ body: { userId: u.id, role }, headers: c.req.raw.headers });
	return c.json({ ok: true });
});

team.post("/:id/reset-link", async (c) => {
	const u = await target(c);
	assertCanManage(c, u);
	if (u.banned) throw new HTTPException(400, { message: "Reactivate this member first" });
	await auth.api.revokeUserSessions({ body: { userId: u.id }, headers: c.req.raw.headers });
	return c.json(await issueInvite(u, c.var.actor));
});

team.post("/:id/deactivate", async (c) => {
	const u = await target(c, "You can't deactivate yourself");
	assertCanManage(c, u);
	await assertNotLastAdmin(u);
	// ban = sin login + todas sus sesiones revocadas. Su historial conserva el email.
	await auth.api.banUser({ body: { userId: u.id, banReason: "Deactivated by an admin" }, headers: c.req.raw.headers });
	return c.json({ ok: true });
});

team.post("/:id/reactivate", async (c) => {
	const u = await target(c);
	assertCanManage(c, u);
	await auth.api.unbanUser({ body: { userId: u.id }, headers: c.req.raw.headers });
	return c.json({ ok: true });
});

// ---------- /api/admin/access-log (admin) ----------
export const accessLogRoutes = new Hono<AdminVars>();
accessLogRoutes.get("/", need({ audit: ["view"] }), async (c) =>
	c.json(
		await db()
			.select({
				id: accessLog.id,
				name: user.name,
				email: user.email,
				ipAddress: accessLog.ipAddress,
				userAgent: accessLog.userAgent,
				createdAt: accessLog.createdAt,
			})
			.from(accessLog)
			.innerJoin(user, eq(user.id, accessLog.userId))
			.orderBy(desc(accessLog.id))
			.limit(200),
	),
);

// ---------- /api/invite/:token (público: la persona invitada fija su contraseña) ----------
export const invite = new Hono();
invite.get("/:token", async (c) => {
	const inv = await validInvite(c.req.param("token"));
	const u = await db().query.user.findFirst({ where: eq(user.id, inv.userId) });
	return c.json({ name: u!.name, email: u!.email });
});
invite.post("/:token", async (c) => {
	const { password } = await body(c, z.object({ password: z.string().min(12, "Use at least 12 characters").max(128) }));
	const inv = await validInvite(c.req.param("token"));
	const u = await db().query.user.findFirst({ where: eq(user.id, inv.userId) });
	if (!u || u.banned || !isStaffRole(u.role)) throw new HTTPException(400, { message: "This account is not active" });
	// Se reclama el link primero (update condicional): dos requests simultáneos no pueden usarlo los dos.
	const claimed = await db()
		.update(invitations)
		.set({ usedAt: new Date() })
		.where(and(eq(invitations.id, inv.id), isNull(invitations.usedAt)))
		.returning();
	if (!claimed.length) throw new HTTPException(400, { message: "This link is invalid or has expired. Ask an admin for a new one." });
	const ctx = await auth.$context;
	await ctx.internalAdapter.updatePassword(u.id, await ctx.password.hash(password));
	await db().update(user).set({ emailVerified: true }).where(eq(user.id, u.id));
	return c.json({ email: u.email });
});
