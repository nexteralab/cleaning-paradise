import { HTTPException } from "hono/http-exception";
import type { z } from "zod";
import { can, type Permission, type StaffRole } from "@/admin/lib/permissions";

// Variables que el guard de /api/admin/* deja en el contexto.
export type AdminVars = { Variables: { actor: string; userId: string; role: StaffRole } };

/** Middleware de permiso por ruta. La API es la fuente de verdad; la UI solo esconde botones. */
export const need =
	(permission: Permission) => async (c: { var: AdminVars["Variables"] }, next: () => Promise<void>) => {
		if (!can(c.var.role, permission)) throw new HTTPException(403, { message: "You don't have permission to do that" });
		await next();
	};

/** Body JSON validado con zod → 400 legible ("email: Invalid email"). */
export async function body<T extends z.ZodType>(c: { req: { json: () => Promise<unknown> } }, schema: T) {
	const r = schema.safeParse(await c.req.json().catch(() => null));
	if (!r.success)
		throw new HTTPException(400, {
			message: r.error.issues.map((i) => `${i.path.join(".") || "body"}: ${i.message}`).join("; "),
		});
	return r.data as z.infer<T>;
}
