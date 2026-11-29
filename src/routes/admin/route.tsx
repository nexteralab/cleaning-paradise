import { MutationCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Outlet, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import adminCss from "@/admin/admin.css?url";
import { Toaster } from "@/admin/components/ui/sonner";

// Raíz del CMS: su CSS (shadcn), react-query y los toasts. Nada de esto llega al sitio público.
export const Route = createFileRoute("/admin")({
	head: () => ({
		meta: [{ title: "Cleaning Paradise CMS" }, { name: "robots", content: "noindex, nofollow" }],
		links: [{ rel: "stylesheet", href: adminCss }],
	}),
	component: AdminRoot,
});

declare module "@tanstack/react-query" {
	interface Register {
		mutationMeta: { inlineError?: boolean };
	}
}

function AdminRoot() {
	const [queryClient] = useState(
		() =>
			new QueryClient({
				defaultOptions: { queries: { staleTime: 10_000, retry: 1 } },
				// Fallback global: mutaciones fallidas → toast. Las de un modal pasan
				// meta.inlineError y muestran el error dentro del modal.
				mutationCache: new MutationCache({
					onError: (error, _v, _c, mutation) => {
						if (!mutation.meta?.inlineError) toast.error(error.message);
					},
				}),
			}),
	);
	return (
		<QueryClientProvider client={queryClient}>
			<Outlet />
			<Toaster />
		</QueryClientProvider>
	);
}
