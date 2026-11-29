// Better Auth del CMS. SOLO servidor.
//
// Por qué se rehizo (fallaba seguido en Next):
// - El acceso dependía de middleware.ts/proxy.ts (Next 16 lo renombró y un tiempo no
//   corrió) y de que cada página se acordara de validar la sesión. Ahora hay UN guard:
//   beforeLoad de /admin/_authenticated (SSR y navegación) y el middleware de
//   /api/admin/* en src/server/api.ts. Los dos validan contra la tabla `session`.
// - Instancia única por isolate con `env` de cloudflare:workers (antes se armaba por
//   request con getCloudflareContext).
// - baseURL fijo (APP_URL): los links de los emails y la validación de origen no
//   dependen de la cabecera Host.
// - Rate limit de login en D1: en memoria cada isolate tenía su propio contador.
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { admin } from "better-auth/plugins/admin";
import { hashPassword, verifyPassword } from "better-auth/crypto";
import { env } from "@/lib/env";
import { ac, roles } from "@/admin/lib/permissions";
import { db } from "./db";
import * as authSchema from "./db/auth.schema";

// ponytail: puente para los hashes previos a la migración 0008
// (pbkdf2$<iters>$<salt_hex>$<hash_hex>). Better Auth rehashea con scrypt al
// fijar contraseña; cuando ningún `account.password` empiece por "pbkdf2$" se
// borra esto y queda `verifyPassword` a secas.
async function verifyLegacyPbkdf2(stored: string, password: string): Promise<boolean> {
	const [, iterations, saltHex, hashHex] = stored.split("$");
	const salt = Uint8Array.from(saltHex.match(/../g) ?? [], (h) => parseInt(h, 16));
	const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
	const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: Number(iterations), hash: "SHA-256" }, key, 256);
	const hex = [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, "0")).join("");
	return hex === hashHex;
}

export const auth = betterAuth({
	baseURL: env.APP_URL,
	secret: env.AUTH_SECRET,
	database: drizzleAdapter(db(), { provider: "sqlite", schema: authSchema }),
	// Sin registro público: los miembros los invita un admin desde /admin/team.
	emailAndPassword: {
		enabled: true,
		disableSignUp: true,
		minPasswordLength: 12,
		password: {
			hash: hashPassword,
			verify: ({ hash, password }) =>
				hash.startsWith("pbkdf2$") ? verifyLegacyPbkdf2(hash, password) : verifyPassword({ hash, password }),
		},
	},
	session: { expiresIn: 60 * 60 * 24 * 7 },
	rateLimit: { enabled: true, storage: "database", customRules: { "/sign-in/email": { window: 60, max: 5 } } },
	advanced: { ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] } }, // IP real detrás de Cloudflare
	user: { additionalFields: { lastLoginAt: { type: "date", required: false, input: false } } },
	databaseHooks: {
		session: {
			create: {
				after: async (s) => {
					await db().insert(authSchema.accessLog).values({
						userId: s.userId,
						ipAddress: s.ipAddress,
						userAgent: s.userAgent,
						createdAt: new Date(),
					});
				},
			},
		},
	},
	plugins: [admin({ ac, roles, adminRoles: ["admin", "owner"], defaultRole: "editor" })],
});
