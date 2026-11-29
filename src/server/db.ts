import { drizzle } from "drizzle-orm/d1";
import { env } from "@/lib/env";
import * as schema from "./db/schema";

// SOLO servidor. Barato de crear: drizzle solo envuelve el binding.
export { schema };
export const db = () => drizzle(env.DB, { schema });
