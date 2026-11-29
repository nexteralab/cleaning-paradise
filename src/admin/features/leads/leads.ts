import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/admin/lib/api";
import { SERVICE_LABELS } from "@/lib/email/templates/serviceQuote";

// Tipos, servicio y hooks de Leads en un archivo: es un módulo chico.

export const LEAD_STATUSES = ["new", "contacted", "won", "lost"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export interface Lead {
	id: number;
	createdAt: string;
	firstName: string;
	lastName: string | null;
	email: string;
	phone: string | null;
	street: string | null;
	unit: string | null;
	city: string | null;
	zip: string | null;
	services: string[];
	service: string | null;
	date: string | null;
	time: string | null;
	frequency: string | null;
	sqft: string | null;
	pets: string | null;
	notes: string | null;
	promo: boolean;
	source: string;
	status: LeadStatus;
	smsConsent: boolean;
	smsConsentVersion: string | null;
	smsConsentMethod: string | null;
	smsConsentAt: string | null;
}

// Estado = un punto de color + texto neutro (menos color en pantalla).
export const STATUS_INFO: Record<LeadStatus, { label: string; dot: string }> = {
	new: { label: "New", dot: "bg-pink-500" },
	contacted: { label: "Contacted", dot: "bg-blue-500" },
	won: { label: "Won", dot: "bg-emerald-500" },
	lost: { label: "Lost", dot: "bg-muted-foreground/50" },
};

export const SOURCES: Record<string, string> = {
	"home-hero": "Homepage",
	contact: "Contact page",
	"service-quote": "Service page",
	chatbot: "Chatbot",
};

export const fullName = (l: Lead) => [l.firstName, l.lastName].filter(Boolean).join(" ");
export const initials = (l: Lead) => (l.firstName[0] ?? "").concat(l.lastName?.[0] ?? "").toUpperCase();
export const servicesOf = (l: Lead) =>
	(l.services.length ? l.services : l.service ? [l.service] : []).map((s) => SERVICE_LABELS[s] ?? s).join(", ");

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
	["year", 31536000],
	["month", 2592000],
	["week", 604800],
	["day", 86400],
	["hour", 3600],
	["minute", 60],
];
export function ago(iso: string) {
	const s = (new Date(iso).getTime() - Date.now()) / 1000;
	for (const [unit, n] of UNITS) if (Math.abs(s) >= n) return rtf.format(Math.round(s / n), unit);
	return "just now";
}

const KEY = ["leads"] as const;

export const useLeadsQuery = () => useQuery({ queryKey: KEY, queryFn: () => api<Lead[]>("/admin/leads") });

function useLeadMutation<V>(fn: (v: V) => Promise<unknown>, inlineError = false) {
	const qc = useQueryClient();
	return useMutation({ mutationFn: fn, meta: { inlineError }, onSuccess: () => qc.invalidateQueries({ queryKey: KEY }) });
}

export const useSetStatusMutation = () =>
	useLeadMutation((v: { id: number; status: LeadStatus }) => api<Lead>(`/admin/leads/${v.id}`, { method: "PATCH", body: { status: v.status } }));
export const useSmsConsentMutation = () =>
	useLeadMutation((v: { id: number; method: "phone" | "in-person" }) => api<Lead>(`/admin/leads/${v.id}/sms-consent`, { body: { method: v.method } }), true);
export const useDeleteLeadMutation = () => useLeadMutation((id: number) => api(`/admin/leads/${id}`, { method: "DELETE" }), true);
