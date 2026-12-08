import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Mail, Plus, Send, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Heading } from "@/admin/components/layout/heading";
import { Button } from "@/admin/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/admin/components/ui/card";
import { Input } from "@/admin/components/ui/input";
import { api } from "@/admin/lib/api";
import { notificationsInput, type Notifications } from "@/lib/content";
import { ErrorBanner } from "@/admin/features/content/components/error-banner";
import { formatWhen } from "@/admin/features/content/utils/revisions";

type Data = { value: Notifications | null; recipients: string[]; updatedAt: string | null; updatedBy: string | null };
const URL = "/admin/content/settings/notifications";
const KEY = ["settings", "notifications"] as const;

/**
 * CMS › Notifications: a qué correos llega el aviso de cada lead (formularios y chatbot).
 * Sin nada guardado se usa LEAD_NOTIFY_TO del Worker. Solo admin/owner.
 */
export default function NotificationsPage() {
	const q = useQuery({ queryKey: KEY, queryFn: () => api<Data>(URL) });
	if (q.isPending) return <div className="flex justify-center py-24"><Loader2 className="animate-spin text-muted-foreground" /></div>;
	if (q.isError) return <ErrorBanner error={q.error.message} />;
	return <NotificationsForm key={q.data.updatedAt ?? "default"} data={q.data} />;
}

function NotificationsForm({ data }: { data: Data }) {
	const qc = useQueryClient();
	// Arranca con lo que se usa hoy (guardado o el de respaldo del Worker) para que se vea a dónde llegan.
	const [emails, setEmails] = useState<string[]>(data.recipients.length ? data.recipients : [""]);
	const [error, setError] = useState<string | null>(null);
	const save = useMutation({
		mutationFn: (body: Notifications) => api<Data>(URL, { method: "PUT", body }),
		onSuccess: (d) => (qc.setQueryData(KEY, d), toast.success("Saved. New leads go to these emails.")),
		onError: (e) => setError(e.message),
	});
	const test = useMutation({
		mutationFn: () => api<{ to: string[] }>(`${URL}/test`, { method: "POST" }),
		onSuccess: (d) => toast.success(`Test sent to ${d.to.join(", ")}. Check the inbox (and spam).`),
		onError: (e) => toast.error(e.message),
	});

	const saved = data.recipients.join(",");
	const dirty = emails.map((e) => e.trim().toLowerCase()).filter(Boolean).join(",") !== saved;

	const submit = (e: React.FormEvent) => {
		e.preventDefault();
		setError(null);
		const parsed = notificationsInput.safeParse({ leadTo: emails.map((x) => x.trim()).filter(Boolean) });
		if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Check the emails");
		save.mutate(parsed.data);
	};

	return (
		<div className="space-y-6">
			<Heading title="Notifications" description="Where the website sends each new quote request (contact forms and chatbot)." />
			<form onSubmit={submit} className="max-w-2xl space-y-6">
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2"><Mail className="size-4" /> New lead emails</CardTitle>
						<CardDescription>
							Every quote request is emailed to these addresses (up to 5). Replying to that email answers the customer directly.
						</CardDescription>
					</CardHeader>
					<CardContent className="space-y-3">
						{emails.map((v, i) => (
							<div key={i} className="flex gap-2">
								<Input type="email" placeholder="name@cleaningparadisellc.com" value={v} disabled={save.isPending} onChange={(e) => setEmails(emails.map((x, j) => (j === i ? e.target.value : x)))} />
								<Button type="button" variant="ghost" size="icon" className="text-destructive" aria-label="Remove email" disabled={save.isPending || emails.length <= 1} onClick={() => setEmails(emails.filter((_, j) => j !== i))}>
									<Trash2 />
								</Button>
							</div>
						))}
						<Button type="button" variant="outline" size="sm" disabled={save.isPending || emails.length >= 5} onClick={() => setEmails([...emails, ""])}>
							<Plus /> Add email
						</Button>
						<p className="text-xs text-muted-foreground">
							{data.value
								? `Last change ${formatWhen(data.updatedAt!)}${data.updatedBy ? ` by ${data.updatedBy}` : ""}.`
								: "Not set here yet: leads go to the default address configured on the server (shown above). Save to manage it from here."}
						</p>
					</CardContent>
				</Card>
				<ErrorBanner error={error} />
				<div className="flex flex-wrap justify-end gap-2">
					<Button type="button" variant="outline" disabled={dirty || test.isPending || !data.recipients.length} title={dirty ? "Save first" : undefined} onClick={() => test.mutate()}>
						{test.isPending ? <Loader2 className="animate-spin" /> : <Send />} Send test email
					</Button>
					<Button type="submit" disabled={!dirty || save.isPending}>
						{save.isPending && <Loader2 className="animate-spin" />} Save
					</Button>
				</div>
			</form>
		</div>
	);
}
