import { adminClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

// Mismo origen: /api/auth/*.
export const authClient = createAuthClient({ plugins: [adminClient()] });
