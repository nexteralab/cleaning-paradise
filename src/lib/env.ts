// SOLO servidor. Bindings tipados con CloudflareEnv (incluye BUCKET y los secrets
// que agrega src/cf-env.d.ts y que `wrangler types` no conoce).
import { env as raw } from "cloudflare:workers";

export const env = raw as unknown as CloudflareEnv;
