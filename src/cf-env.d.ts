// Augments the Wrangler-generated CloudflareEnv with bindings + secrets the
// generated file doesn't know about (secrets aren't in wrangler.jsonc).
interface CloudflareEnv {
	BUCKET: R2Bucket;
	// Secret de Better Auth (ver src/lib/auth.ts) — secret del Worker.
	AUTH_SECRET?: string;
	// Resend transactional email (optional — email is skipped if unset).
	RESEND_API_KEY?: string;
	EMAIL_FROM?: string;
	APP_URL: string;
	// Solo para POST /api/setup (alta del primer admin). Secret del Worker.
	ADMIN_TOKEN?: string;
	LEAD_NOTIFY_TO?: string;
	// Turnstile: secret del Worker + hostnames del sitio aceptados (coma), ver src/server/contact.ts.
	TURNSTILE_SECRET?: string;
	TURNSTILE_HOSTNAMES?: string;
	// CMS › Analytics: leer Analytics Engine por la SQL API. Token: Account › Account Analytics › Read.
	CF_ACCOUNT_ID?: string;
	CF_ANALYTICS_TOKEN?: string;
}
