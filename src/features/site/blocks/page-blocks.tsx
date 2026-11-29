import { Fragment, type ReactNode } from "react";
import WhyChooseUs from "@/components/WhyChooseUs";
import { FaqSection, HeroSection, ServicesSection } from "@/features/home/home-client";
import { HowItWorksSection, TrustSection } from "@/features/home/sections";
import { TestimonialsSection } from "@/features/home/TestimonialsSection";
import type { BlockProps, BlockType, PageBlock } from "@/lib/page-blocks";
import type { SiteFaq } from "@/server/content";
import { CtaBand, FeatureGrid, Gallery, StatsBand, TextBlock, TextImage } from "./common";

/** Datos de la página que algunos bloques muestran (vienen del loader, no de las props). */
export interface BlockData {
	faqs: SiteFaq[];
}

const RENDER: { [T in BlockType]: (p: BlockProps<T>, d: BlockData) => ReactNode } = {
	homeHero: (p) => <HeroSection p={p} />,
	trustStats: (p) => <TrustSection p={p} />,
	servicesShowcase: (p) => <ServicesSection p={p} />,
	howItWorks: (p) => <HowItWorksSection p={p} />,
	whyChooseUs: (p) => <WhyChooseUs p={p} />,
	testimonials: (p) => <TestimonialsSection p={p} />,
	faq: (p, d) => <FaqSection p={p} faqs={d.faqs} />,
	ctaBand: (p) => <CtaBand p={p} />,
	textImage: (p) => <TextImage p={p} />,
	featureGrid: (p) => <FeatureGrid p={p} />,
	statsBand: (p) => <StatsBand p={p} />,
	gallery: (p) => <Gallery p={p} />,
	textBlock: (p) => <TextBlock p={p} />,
};

/** Las secciones de una página del constructor, en orden (las ocultas no se pintan). */
export function PageBlocks({ blocks, data }: { blocks: PageBlock[]; data: BlockData }) {
	return blocks
		.filter((b) => !b.hidden)
		.map((b) => (
			// data-block: el editor hace scroll en el preview hasta la sección que se está editando.
			<Fragment key={b.id}>
				<div data-block={b.id} className="scroll-mt-24" />
				{(RENDER[b.type] as (p: unknown, d: BlockData) => ReactNode)(b.props, data)}
			</Fragment>
		));
}
