import { Fragment, type ReactNode } from "react";
import WhyChooseUs from "@/components/WhyChooseUs";
import { FaqSection, HeroSection, ServicesSection } from "@/features/home/home-client";
import { HowItWorksSection, TrustSection } from "@/features/home/sections";
import { TestimonialsSection } from "@/features/home/TestimonialsSection";
import type { BlockProps, BlockType, PageBlock } from "@/lib/page-blocks";
import type { SiteFaq } from "@/server/content";
import { CtaBand, FeatureGrid, Gallery, StatsBand, TextBlock, TextImage } from "./common";
import { AboutHero, AboutStory, AboutTeam, AboutValues, ContactFormSection, ContactHero, CtaSplit, ReviewsBand } from "./about";
import { CityAreas, CityBlog, CityFaq, CityReviews, CityHero, CityLocal, CityServices, CityStats, type CityData, type CityPost } from "./city";
import { LegalHeader, LegalText, SmsPrivacy, SmsTerms } from "./legal";
import { Callout, Coverage, PhotoStrip, QuoteSection, ServiceFaq, ServiceHero, ServiceIntro, ServiceNotesSection } from "@/features/services/sections";

/** Datos de la página que algunos bloques muestran (vienen del loader, no de las props). */
export interface BlockData {
	faqs: SiteFaq[];
	/** Solo en /locations/<slug>: la ciudad (con lo editado) y sus posts del blog. Sin ella las secciones de ciudad no se pintan. */
	city?: CityData;
	posts?: CityPost[];
}

const RENDER: { [T in BlockType]: (p: BlockProps<T>, d: BlockData) => ReactNode } = {
	homeHero: (p) => <HeroSection p={p} />,
	trustStats: (p) => <TrustSection p={p} />,
	servicesShowcase: (p) => <ServicesSection p={p} />,
	howItWorks: (p) => <HowItWorksSection p={p} />,
	whyChooseUs: (p, d) => <WhyChooseUs p={p} city={d.city?.name} notes={d.city?.whyNotes} intro={d.city?.whyIntro} />,
	testimonials: (p) => <TestimonialsSection p={p} />,
	faq: (p, d) => <FaqSection p={p} faqs={d.faqs} />,
	ctaBand: (p) => <CtaBand p={p} />,
	textImage: (p) => <TextImage p={p} />,
	featureGrid: (p) => <FeatureGrid p={p} />,
	statsBand: (p) => <StatsBand p={p} />,
	gallery: (p) => <Gallery p={p} />,
	textBlock: (p) => <TextBlock p={p} />,
	serviceHero: (p) => <ServiceHero p={p} />,
	serviceIntro: (p) => <ServiceIntro p={p} />,
	photoStrip: (p) => <PhotoStrip p={p} />,
	serviceNotes: (p) => <ServiceNotesSection p={p} />,
	callout: (p) => <Callout p={p} />,
	quoteSection: (p) => <QuoteSection p={p} />,
	coverage: (p) => <Coverage p={p} />,
	serviceFaq: (p, d) => <ServiceFaq p={p} faqs={d.faqs} />,
	legalHeader: (p) => <LegalHeader p={p} />,
	legalText: (p) => <LegalText p={p} />,
	smsTerms: () => <SmsTerms />,
	smsPrivacy: () => <SmsPrivacy />,
	aboutHero: (p) => <AboutHero p={p} />,
	aboutStory: (p) => <AboutStory p={p} />,
	aboutValues: (p) => <AboutValues p={p} />,
	aboutTeam: (p) => <AboutTeam p={p} />,
	reviewsBand: (p) => <ReviewsBand p={p} />,
	ctaSplit: (p) => <CtaSplit p={p} />,
	contactHero: (p) => <ContactHero p={p} />,
	contactForm: (p) => <ContactFormSection p={p} />,
	cityHero: (p, d) => d.city && <CityHero p={p} loc={d.city} />,
	cityStats: (p, d) => d.city && <CityStats p={p} loc={d.city} />,
	cityServices: (p, d) => d.city && <CityServices p={p} loc={d.city} />,
	cityLocal: (_, d) => d.city && <CityLocal loc={d.city} />,
	cityReviews: (p, d) => d.city && <CityReviews p={p} loc={d.city} />,
	cityFaq: (p, d) => d.city && <CityFaq p={p} loc={d.city} />,
	cityAreas: (p, d) => d.city && <CityAreas p={p} loc={d.city} />,
	cityBlog: (p, d) => d.city && <CityBlog p={p} posts={d.posts ?? []} />,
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
