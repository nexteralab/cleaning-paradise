import type { Json } from "@/server/content";
import { locations, type Location } from "./locations-data";

/** La ciudad con lo editado (CMS › Pages › ciudad › Edit page) encima de los valores del código. */
export function cityWithOverrides(slug: string, override?: { [k: string]: Json } | null): Location | undefined {
	const base = locations[slug];
	if (!base) return undefined;
	return { ...base, ...(override as Partial<Location> | null | undefined) };
}
