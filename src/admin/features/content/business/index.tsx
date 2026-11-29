import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import type { z } from "zod";
import { Heading } from "@/admin/components/layout/heading";
import { Button } from "@/admin/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/admin/components/ui/card";
import { Checkbox } from "@/admin/components/ui/checkbox";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/admin/components/ui/form";
import { Input } from "@/admin/components/ui/input";
import { Textarea } from "@/admin/components/ui/textarea";
import { useStaff } from "@/admin/hooks/use-staff";
import { businessInput } from "@/lib/content";
import { ErrorBanner } from "../components/error-banner";
import { RevisionHistory } from "../components/revision-history";
import { useBusinessQuery, useUpdateBusinessMutation } from "../hooks/use-content";
import { formatWhen } from "../utils/revisions";

type FormIn = z.input<typeof businessInput>;
type FormOut = z.output<typeof businessInput>;
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;

/** Texto multilínea ↔ lista (una URL por línea). */
const lines = (v: string) => v.split("\n").map((s) => s.trim()).filter(Boolean);

/**
 * CMS › Business info: lo que Google lee del negocio (schema LocalBusiness en todas las
 * páginas). Tiene que coincidir con el perfil de Google: mismo nombre, teléfono y zona.
 */
export default function BusinessPage() {
	const biz = useBusinessQuery();
	if (biz.isPending) return <div className="flex justify-center py-24"><Loader2 className="animate-spin text-muted-foreground" /></div>;
	if (biz.isError) return <ErrorBanner error={biz.error.message} />;
	// key: tras guardar o restaurar, el formulario se rearma con los valores nuevos.
	return <BusinessForm key={biz.data.updatedAt ?? "default"} data={biz.data} />;
}

function BusinessForm({ data }: { data: NonNullable<ReturnType<typeof useBusinessQuery>["data"]> }) {
	const save = useUpdateBusinessMutation();
	const canEdit = useStaff().can({ content: ["edit"] });
	const [error, setError] = useState<string | null>(null);
	const form = useForm<FormIn, unknown, FormOut>({ resolver: zodResolver(businessInput), defaultValues: data.value, mode: "onTouched" });
	const busy = !canEdit || save.isPending;

	const text = (name: keyof FormIn, label: string, opts: { placeholder?: string; help?: string; type?: string } = {}) => (
		<FormField
			control={form.control}
			name={name}
			render={({ field }) => (
				<FormItem>
					<FormLabel>{label}</FormLabel>
					<FormControl>
						<Input type={opts.type} placeholder={opts.placeholder} disabled={busy} {...field} value={(field.value as string | number | null) ?? ""} />
					</FormControl>
					{opts.help && <FormDescription>{opts.help}</FormDescription>}
					<FormMessage />
				</FormItem>
			)}
		/>
	);

	const submit = (value: FormOut) => {
		setError(null);
		save.mutate(value, { onSuccess: () => toast.success("Business info saved. Live on every page within a minute."), onError: (e) => setError(e.message) });
	};

	return (
		<Form {...form}>
			<form onSubmit={form.handleSubmit(submit)} className="max-w-4xl space-y-6">
				<Heading
					title="Business info"
					description="What Google reads about the business on every page (LocalBusiness schema). Keep it identical to the Google Business Profile."
					aside={data.updatedAt && <span className="text-sm text-muted-foreground">Edited {formatWhen(data.updatedAt)} by {data.updatedBy}</span>}
				/>

				<Card>
					<CardHeader>
						<CardTitle>Name & contact</CardTitle>
					</CardHeader>
					<CardContent className="grid gap-4 sm:grid-cols-2">
						{text("name", "Business name", { help: "Exactly as on Google." })}
						{text("legalName", "Legal name")}
						{text("telephone", "Phone", { placeholder: "+1-425-610-0241" })}
						{text("email", "Email", { type: "email" })}
						<div className="sm:col-span-2">
							<FormField
								control={form.control}
								name="description"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Short description</FormLabel>
										<FormControl>
											<Textarea rows={2} disabled={busy} {...field} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Location & service area</CardTitle>
						<CardDescription>A service-area business: no street address, same as the Google profile. Cities served come from the city pages.</CardDescription>
					</CardHeader>
					<CardContent className="grid gap-4 sm:grid-cols-3">
						{text("addressLocality", "City")}
						{text("addressRegion", "State")}
						{text("postalCode", "ZIP")}
						<FormField
							control={form.control}
							name="latitude"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Latitude</FormLabel>
									<FormControl>
										<Input type="number" step="any" disabled={busy} value={field.value ?? ""} onChange={(e) => field.onChange(e.target.value === "" ? null : Number(e.target.value))} />
									</FormControl>
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name="longitude"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Longitude</FormLabel>
									<FormControl>
										<Input type="number" step="any" disabled={busy} value={field.value ?? ""} onChange={(e) => field.onChange(e.target.value === "" ? null : Number(e.target.value))} />
									</FormControl>
								</FormItem>
							)}
						/>
						{text("mapUrl", "Google Maps link")}
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Hours & details</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<FormField
							control={form.control}
							name="openingDays"
							render={({ field }) => (
								<FormItem>
									<FormLabel>Open on</FormLabel>
									<div className="flex flex-wrap gap-3">
										{DAYS.map((d) => (
											<label key={d} className="flex items-center gap-1.5 text-sm">
												<Checkbox
													checked={field.value?.includes(d)}
													disabled={busy}
													onCheckedChange={(on) => field.onChange(on ? DAYS.filter((x) => x === d || field.value?.includes(x)) : field.value?.filter((x) => x !== d))}
												/>
												{d.slice(0, 3)}
											</label>
										))}
									</div>
								</FormItem>
							)}
						/>
						<div className="grid gap-4 sm:grid-cols-4">
							{text("opens", "Opens", { type: "time" })}
							{text("closes", "Closes", { type: "time" })}
							{text("priceRange", "Price range", { placeholder: "$$" })}
							{text("foundingDate", "Founded", { placeholder: "2019-04-15" })}
						</div>
						<div className="grid gap-4 sm:grid-cols-2">
							{text("founderName", "Founder")}
							{text("paymentAccepted", "Payment accepted")}
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle>Profiles</CardTitle>
						<CardDescription>Only profiles with the same name, phone and area as the site (Google, Facebook, Instagram, BBB…). One URL per line.</CardDescription>
					</CardHeader>
					<CardContent>
						<FormField
							control={form.control}
							name="sameAs"
							render={({ field }) => (
								<FormItem>
									<FormControl>
										<Textarea
											rows={6}
											className="font-mono text-xs"
											disabled={busy}
											defaultValue={(field.value ?? []).join("\n")}
											onBlur={(e) => field.onChange(lines(e.target.value))}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
					</CardContent>
				</Card>

				<ErrorBanner error={error} />
				{canEdit && (
					<div className="sticky bottom-4 flex justify-end">
						<Button type="submit" disabled={save.isPending || !form.formState.isDirty} className="shadow-lg">
							{save.isPending && <Loader2 className="animate-spin" />} Save business info
						</Button>
					</div>
				)}

				<Card>
					<CardHeader>
						<CardTitle>History</CardTitle>
					</CardHeader>
					<CardContent>
						<RevisionHistory entity="settings" entityId="business" />
					</CardContent>
				</Card>
			</form>
		</Form>
	);
}
