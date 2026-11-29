import { CalendarDays, Home, Mail, MapPin, MessageSquare, PawPrint, Phone, Sparkles, Tag, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/admin/components/confirm-dialog";
import { Button } from "@/admin/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/admin/components/ui/sheet";
import { useStaff } from "@/admin/hooks/use-staff";
import { cn } from "@/admin/lib/utils";
import {
	LEAD_STATUSES,
	SOURCES,
	STATUS_INFO,
	ago,
	fullName,
	initials,
	servicesOf,
	useDeleteLeadMutation,
	useSetStatusMutation,
	useSmsConsentMutation,
	type Lead,
} from "../leads";

function Row({ icon: Icon, label, children }: { icon: typeof Mail; label: string; children: React.ReactNode }) {
	if (!children) return null;
	return (
		<div className="flex gap-3">
			<Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
			<div className="min-w-0">
				<div className="text-xs text-muted-foreground">{label}</div>
				<div className="text-sm break-words">{children}</div>
			</div>
		</div>
	);
}

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
	<section className="space-y-3">
		<h3 className="text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">{title}</h3>
		{children}
	</section>
);

/** Detalle de un lead: estado, llamar/escribir, datos, consentimiento SMS verbal y borrado. */
export function LeadDetail({ lead: l, onDeleted }: { lead: Lead; onDeleted?: () => void }) {
	const { can } = useStaff();
	const setStatus = useSetStatusMutation();
	const consent = useSmsConsentMutation();
	const remove = useDeleteLeadMutation();
	const [consentMethod, setConsentMethod] = useState<"phone" | "in-person" | null>(null);
	const [confirmDelete, setConfirmDelete] = useState(false);
	const tel = l.phone?.replace(/[^\d+]/g, "");
	const address = [l.street, l.unit, l.city, l.zip].filter(Boolean).join(", ");
	const when = [l.frequency, l.date, l.time].filter(Boolean).join(" · ");

	return (
		<div className="space-y-6">
			<div className="flex items-center gap-4">
				<div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-muted text-lg font-semibold text-muted-foreground">{initials(l)}</div>
				<div className="min-w-0">
					<h2 className="truncate text-xl font-semibold">{fullName(l)}</h2>
					<p className="text-sm text-muted-foreground">
						{ago(l.createdAt)} via {SOURCES[l.source] ?? l.source} · {new Date(l.createdAt).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}
					</p>
				</div>
			</div>

			{/* Estado: control segmentado (un clic lo cambia) */}
			<div className="grid grid-cols-4 gap-1 rounded-lg bg-muted p-1" role="radiogroup" aria-label="Status">
				{LEAD_STATUSES.map((s) => {
					const on = l.status === s;
					return (
						<button
							key={s}
							type="button"
							role="radio"
							aria-checked={on}
							disabled={!can({ leads: ["edit"] }) || setStatus.isPending}
							onClick={() => !on && setStatus.mutate({ id: l.id, status: s }, { onSuccess: () => toast.success(`Marked as ${STATUS_INFO[s].label}`) })}
							className={cn(
								"flex items-center justify-center gap-1.5 rounded-md py-1.5 text-sm font-medium transition-colors disabled:cursor-default",
								on ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground",
							)}
						>
							<span className={cn("size-1.5 rounded-full", STATUS_INFO[s].dot)} />
							{STATUS_INFO[s].label}
						</button>
					);
				})}
			</div>

			<div className="grid grid-cols-2 gap-3">
				<Button asChild variant="outline" className="h-auto flex-col gap-1 py-3" disabled={!tel}>
					<a href={tel ? `tel:${tel}` : undefined} aria-disabled={!tel}>
						<Phone /> Call
					</a>
				</Button>
				<Button asChild variant="outline" className="h-auto flex-col gap-1 py-3">
					<a href={`mailto:${l.email}`}>
						<Mail /> Email
					</a>
				</Button>
			</div>

			<Section title="Contact">
				<Row icon={Mail} label="Email">{l.email}</Row>
				<Row icon={Phone} label="Phone">{l.phone}</Row>
				<Row icon={MessageSquare} label="Text opt-in">
					{l.smsConsent ? (
						<span>
							Yes{" "}
							<span className="text-muted-foreground">
								· {[l.smsConsentMethod, l.smsConsentVersion && `v${l.smsConsentVersion}`, l.smsConsentAt && new Date(l.smsConsentAt).toLocaleDateString("en-US", { dateStyle: "medium" })].filter(Boolean).join(" · ")}
							</span>
						</span>
					) : (
						<div className="flex flex-wrap items-center gap-2">
							<span className="font-medium">No — do not text</span>
							{l.phone?.trim() && can({ leads: ["edit"] }) && (
								<>
									<span className="text-muted-foreground">· Record verbal consent:</span>
									<Button size="sm" variant="outline" className="h-7 rounded-full" onClick={() => setConsentMethod("phone")}>Phone</Button>
									<Button size="sm" variant="outline" className="h-7 rounded-full" onClick={() => setConsentMethod("in-person")}>In person</Button>
								</>
							)}
						</div>
					)}
				</Row>
			</Section>

			<Section title="Request">
				<Row icon={Sparkles} label="Services">{servicesOf(l)}</Row>
				<Row icon={CalendarDays} label="When">{when}</Row>
				<Row icon={MapPin} label="Address">{address}</Row>
				<Row icon={Home} label="Home size">{l.sqft && `${l.sqft} sq ft`}</Row>
				<Row icon={PawPrint} label="Pets">{l.pets}</Row>
				<Row icon={Tag} label="Promo">{l.promo && "10% off first clean"}</Row>
			</Section>

			{l.notes && (
				<Section title="Notes">
					<p className="rounded-lg border bg-muted/40 p-4 text-sm leading-relaxed whitespace-pre-wrap">{l.notes}</p>
				</Section>
			)}

			{can({ leads: ["delete"] }) && (
				<div className="border-t pt-4">
					<Button variant="ghost" size="sm" className="text-muted-foreground hover:text-destructive" onClick={() => setConfirmDelete(true)}>
						<Trash2 /> Delete lead
					</Button>
				</div>
			)}

			<ConfirmDialog
				open={!!consentMethod}
				onOpenChange={(o) => !o && setConsentMethod(null)}
				title={`Record SMS consent given ${consentMethod === "phone" ? "by phone" : "in person"}?`}
				desc="Only if you read the full script at /terms#sms-consent and the customer said an explicit YES. A refusal or no answer is NOT consent."
				confirmText="Record consent"
				isLoading={consent.isPending}
				handleConfirm={() =>
					consentMethod &&
					consent.mutate({ id: l.id, method: consentMethod }, { onSuccess: () => (toast.success("SMS consent recorded"), setConsentMethod(null)), onError: (e) => toast.error(e.message) })
				}
			/>
			<ConfirmDialog
				open={confirmDelete}
				onOpenChange={setConfirmDelete}
				destructive
				title={`Delete ${fullName(l)}?`}
				desc="The lead and its details are removed for good. This can't be undone."
				confirmText="Delete lead"
				isLoading={remove.isPending}
				handleConfirm={() => remove.mutate(l.id, { onSuccess: () => (toast.success("Lead deleted"), setConfirmDelete(false), onDeleted?.()), onError: (e) => toast.error(e.message) })}
			/>
		</div>
	);
}

/** En celular el detalle abre en un panel lateral (en escritorio va al lado de la lista). */
export function LeadSheet({ lead, open, onOpenChange }: { lead: Lead | null; open: boolean; onOpenChange: (o: boolean) => void }) {
	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<SheetContent className="w-full overflow-y-auto sm:max-w-lg">
				<SheetHeader className="sr-only">
					<SheetTitle>{lead ? fullName(lead) : "Lead"}</SheetTitle>
				</SheetHeader>
				<div className="p-4">{lead && <LeadDetail lead={lead} onDeleted={() => onOpenChange(false)} />}</div>
			</SheetContent>
		</Sheet>
	);
}
