// Logo + nombre del CMS (login, invitación y cabecera del sidebar).
export function BrandMark({ className = "size-8" }: { className?: string }) {
	return <img src="/img/logo-96.png" alt="" width={96} height={96} className={`${className} shrink-0 rounded-lg object-contain`} />;
}

export function Brand() {
	return (
		<div className="flex items-center justify-center gap-2.5">
			<BrandMark className="size-10" />
			<div className="leading-tight">
				<div className="text-lg font-semibold">Cleaning Paradise</div>
				<div className="text-xs text-muted-foreground">Website CMS</div>
			</div>
		</div>
	);
}
