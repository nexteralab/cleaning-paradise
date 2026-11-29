import { z } from "zod";
import { COMMON_BLOCKS } from "./common";
import type { BlockDef } from "./define";
import { HOME_BLOCKS } from "./home";

// Constructor de páginas (CMS › Pages › Edit page): una página = bloques en orden
// { id, type, hidden, props }. pages.blocks null = la composición del diseño (DEFAULT_LAYOUTS).
// Cualquier bloque se puede agregar a cualquier página del constructor. Patrón de bison.

export const BLOCKS = { ...HOME_BLOCKS, ...COMMON_BLOCKS } satisfies Record<string, BlockDef>;
export type BlockType = keyof typeof BLOCKS;
export const BLOCK_TYPES = Object.keys(BLOCKS) as [BlockType, ...BlockType[]];
export type BlockProps<T extends BlockType> = z.output<(typeof BLOCKS)[T]["schema"]>;
/** Orden del catálogo "Add section": primero lo genérico, después las secciones del diseño. */
export const CATALOG: BlockType[] = [...(Object.keys(COMMON_BLOCKS) as BlockType[]), ...(Object.keys(HOME_BLOCKS) as BlockType[])];

export type Json = string | number | boolean | null | Json[] | { [k: string]: Json };
export interface PageBlock {
	id: string;
	type: BlockType;
	hidden: boolean;
	props: { [k: string]: Json };
}

export const newBlockId = () => `b-${Math.random().toString(36).slice(2, 10)}`;

/** Un bloque: props validadas con el esquema de su tipo (los paths de error empiezan en el bloque). */
export const pageBlock = z
	.object({ id: z.string().regex(/^[a-z0-9-]{1,40}$/), type: z.enum(BLOCK_TYPES), hidden: z.boolean().default(false), props: z.record(z.string(), z.unknown()) })
	.transform((b, ctx) => {
		const r = BLOCKS[b.type].schema.safeParse(b.props);
		if (!r.success) {
			for (const i of r.error.issues) ctx.addIssue({ code: "custom", message: i.message, path: ["props", ...i.path] });
			return z.NEVER;
		}
		return { ...b, props: r.data as PageBlock["props"] } satisfies PageBlock;
	});
export const pageBlocksInput = z.object({ blocks: z.array(pageBlock).min(1, "Add at least one section").max(40, "Up to 40 sections per page") });
export type PageBlocksInput = z.input<typeof pageBlocksInput>;

type LayoutEntry = { [T in BlockType]: { type: T; props?: Partial<z.input<(typeof BLOCKS)[T]["schema"]>> } }[BlockType];
const L = <T extends BlockType>(type: T, props?: Partial<z.input<(typeof BLOCKS)[T]["schema"]>>) => ({ type, props }) as LayoutEntry;

/** Composición del diseño de cada página del constructor (lo que muestra hasta que alguien la edita, y "Reset to design"). */
export const DEFAULT_LAYOUTS = {
	"/": [L("homeHero"), L("trustStats"), L("servicesShowcase"), L("howItWorks"), L("whyChooseUs"), L("testimonials"), L("faq")],
} satisfies Record<string, LayoutEntry[]>;

export type BuilderPath = keyof typeof DEFAULT_LAYOUTS;
export const BUILDER_PAGES = Object.keys(DEFAULT_LAYOUTS) as BuilderPath[];
export const isBuilderPage = (path: string): path is BuilderPath => path in DEFAULT_LAYOUTS;

export const blockWithDefaults = (type: BlockType, props?: object, id = newBlockId()): PageBlock => ({
	id,
	type,
	hidden: false,
	props: structuredClone({ ...BLOCKS[type].defaults, ...props }) as PageBlock["props"],
});
const slugOf = (path: string) => (path === "/" ? "home" : path.replace(/^\//, "").replace(/[^a-z0-9]+/g, "-")).slice(0, 30);
export const defaultBlocks = (path: BuilderPath): PageBlock[] => DEFAULT_LAYOUTS[path].map((e, i) => blockWithDefaults(e.type, e.props, `${slugOf(path)}-${i + 1}`));
