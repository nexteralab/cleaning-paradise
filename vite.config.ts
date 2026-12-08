import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { cloudflare } from "@cloudflare/vite-plugin";

export default defineConfig({
	resolve: { tsconfigPaths: true },
	environments: {
		ssr: {
			// Ver src/server.ts: estos paquetes resuelven imports virtuales del plugin
			// de TanStack Start y no se pueden pre-bundlear.
			optimizeDeps: { exclude: ["@tanstack/start-server-core", "@tanstack/react-start-server"] },
		},
	},
	plugins: [cloudflare({ viteEnvironment: { name: "ssr" }, remoteBindings: !process.env.CF_LOCAL }), tailwindcss(), tanstackStart(), viteReact()],
});
