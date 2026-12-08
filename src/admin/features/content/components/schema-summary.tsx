/** "Schema the page already sends": lo que la página genera sola para Google, en palabras, con el código plegado. */
export function SchemaSummary({ rows, code, note }: { rows: [string, string][]; code: object; note: string }) {
	return (
		<div className="space-y-2 rounded-md border p-3">
			<div className="text-sm font-medium">Schema the page already sends</div>
			<p className="text-sm text-muted-foreground">{note}</p>
			<dl className="grid gap-x-4 gap-y-1.5 text-sm sm:grid-cols-[140px_minmax(0,1fr)]">
				{rows.map(([k, v]) => (
					<div key={k} className="contents">
						<dt className="text-muted-foreground">{k}</dt>
						<dd className="min-w-0">{v}</dd>
					</div>
				))}
			</dl>
			<details>
				<summary className="cursor-pointer text-xs text-primary">View code</summary>
				<pre className="mt-2 max-h-80 overflow-y-auto rounded bg-muted p-3 font-mono text-xs break-all whitespace-pre-wrap">{JSON.stringify(code, null, 2)}</pre>
			</details>
		</div>
	);
}
