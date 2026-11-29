

interface HeadingProps {
    title: string;
    description?: string;
    /** Va al lado del título, en la misma línea (p. ej. "actualizado hace 2 días"). */
    aside?: React.ReactNode;
}

export function Heading({ title, description, aside }: HeadingProps) {
    return (
        <div>
            <div className="flex flex-wrap items-baseline gap-x-3">
                <h2 className="text-2xl font-bold tracking-tight capitalize">{title}</h2>
                {aside}
            </div>
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
    );
}
