import { Check, Copy, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/admin/components/confirm-dialog";
import { Heading } from "@/admin/components/layout/heading";
import { Button } from "@/admin/components/ui/button";
import { Input } from "@/admin/components/ui/input";
import { Skeleton } from "@/admin/components/ui/skeleton";
import { useStaff } from "@/admin/hooks/use-staff";
import { ErrorBanner } from "../components/error-banner";
import { useDeleteMediaMutation, useMediaListQuery, useUpdateMediaMutation, useUploadMediaMutation } from "../hooks/use-content";
import type { Media } from "../interfaces/content";

const ACCEPT = "image/jpeg,image/png,image/webp,image/avif,image/gif";

/** CMS › Media: todas las imágenes subidas. Se achican en el navegador y el sitio las sirve optimizadas. */
export default function MediaPage() {
	const media = useMediaListQuery();
	const canEdit = useStaff().can({ content: ["edit"] });
	const upload = useUploadMediaMutation();
	const fileRef = useRef<HTMLInputElement>(null);
	const [queue, setQueue] = useState(0);

	const uploadAll = async (files: FileList | null) => {
		if (!files?.length) return;
		const list = [...files];
		setQueue(list.length);
		let ok = 0;
		for (const file of list) {
			try {
				await upload.mutateAsync({ file });
				ok++;
			} catch (e) {
				toast.error(`${file.name}: ${(e as Error).message}`);
			}
			setQueue((n) => n - 1);
		}
		if (ok) toast.success(ok === 1 ? "Image uploaded" : `${ok} images uploaded`);
	};

	return (
		<div className="space-y-6">
			<div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
				<Heading title="Media" description="Images for the blog and for sharing pages. Big photos are shrunk before uploading, and the site serves them optimized." />
				{canEdit && (
					<>
						<Button onClick={() => fileRef.current?.click()} disabled={queue > 0}>
							{queue > 0 ? <Loader2 className="animate-spin" /> : <ImagePlus />} {queue > 0 ? `Uploading ${queue}…` : "Upload images"}
						</Button>
						<input ref={fileRef} type="file" accept={ACCEPT} multiple hidden onChange={(e) => (uploadAll(e.target.files), (e.target.value = ""))} />
					</>
				)}
			</div>
			{media.isError ? (
				<ErrorBanner error={media.error.message} />
			) : media.isPending ? (
				<div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
					{Array.from({ length: 10 }).map((_, i) => (
						<Skeleton key={i} className="aspect-square" />
					))}
				</div>
			) : media.data.length === 0 ? (
				<p className="rounded-md border border-dashed py-16 text-center text-sm text-muted-foreground">No images yet.</p>
			) : (
				<div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
					{media.data.map((m) => (
						<MediaCard key={m.id} m={m} canEdit={canEdit} />
					))}
				</div>
			)}
		</div>
	);
}

function MediaCard({ m, canEdit }: { m: Media; canEdit: boolean }) {
	const update = useUpdateMediaMutation();
	const del = useDeleteMediaMutation();
	const [alt, setAlt] = useState(m.alt);
	const [copied, setCopied] = useState(false);
	const [confirm, setConfirm] = useState(false);
	const saveAlt = () => alt.trim() !== m.alt && update.mutate({ id: m.id, alt: alt.trim() }, { onSuccess: () => toast.success("Description saved") });

	return (
		<div className="group overflow-hidden rounded-lg border bg-card">
			<div className="relative">
				<img src={`${m.url}?w=800`} alt={m.alt} loading="lazy" className="aspect-square w-full bg-muted object-cover" />
				<div className="absolute top-2 right-2 flex gap-1 opacity-0 transition group-hover:opacity-100 focus-within:opacity-100">
					<Button
						size="icon"
						variant="secondary"
						className="size-7"
						aria-label="Copy image URL"
						onClick={() => navigator.clipboard.writeText(m.url).then(() => (setCopied(true), setTimeout(() => setCopied(false), 1500)))}
					>
						{copied ? <Check /> : <Copy />}
					</Button>
					{canEdit && (
						<Button size="icon" variant="secondary" className="size-7 text-destructive" aria-label="Delete image" onClick={() => setConfirm(true)}>
							<Trash2 />
						</Button>
					)}
				</div>
			</div>
			<div className="space-y-1 p-2">
				<Input
					value={alt}
					onChange={(e) => setAlt(e.target.value)}
					onBlur={saveAlt}
					onKeyDown={(e) => e.key === "Enter" && (e.currentTarget as HTMLInputElement).blur()}
					placeholder="Describe the image…"
					disabled={!canEdit}
					className="h-8 text-xs"
					aria-label="Image description"
				/>
				<p className="truncate text-[11px] text-muted-foreground">
					{m.width && m.height ? `${m.width}×${m.height}` : ""}
					{m.size ? ` · ${Math.round(m.size / 1024)} KB` : ""}
				</p>
			</div>
			<ConfirmDialog
				open={confirm}
				onOpenChange={setConfirm}
				destructive
				title="Delete this image?"
				desc="It's removed from storage for good. If a post or page still uses it, you'll be told where first."
				confirmText="Delete image"
				isLoading={del.isPending}
				handleConfirm={() => del.mutate(m.id, { onSuccess: () => (toast.success("Image deleted"), setConfirm(false)), onError: (e) => (toast.error(e.message), setConfirm(false)) })}
			/>
		</div>
	);
}
