import { z } from "zod";
import { defineBlock } from "./define";
import { F } from "./fields";

// Páginas legales (Privacy, Terms). El texto se edita como documento simple
// (src/components/SimpleMarkdown.tsx). Las secciones de SMS son FIJAS: es el texto
// aprobado por Twilio (A2P 10DLC) y su versión está en src/lib/sms-consent.ts.

const DOC_HELP = "## Heading on its own paragraph · - item for lists · > quote · [link](/contact) · **bold**. Leave a blank line between paragraphs.";

export const legalHeader = defineBlock({
	label: "Legal page title",
	description: "Page title with the “Last updated” date.",
	schema: z.object({ title: F.text("Title"), updated: F.text("Last updated", "Change it when you change the text, e.g. November 2026.") }),
	// Fecha real del último cambio de texto (el de SMS: SMS_CONSENT_VERSION 2026-10-09).
	defaults: { title: "Terms of Service", updated: "October 2026" },
});

export const legalText = defineBlock({
	label: "Document text",
	description: "Headings, paragraphs and lists, like a written document.",
	schema: z.object({ text: F.textarea("Text", DOC_HELP) }),
	defaults: { text: "## A heading\n\nA paragraph of text." },
});

export const smsTerms = defineBlock({
	label: "SMS terms (fixed)",
	description: "Text-message program terms and the consent script approved by Twilio. Fixed: ask the developer to change it.",
	schema: z.object({}),
	defaults: {},
	fixed: true,
});

export const smsPrivacy = defineBlock({
	label: "SMS privacy (fixed)",
	description: "How text-message consent is collected and protected, as approved by Twilio. Fixed: ask the developer to change it.",
	schema: z.object({}),
	defaults: {},
	fixed: true,
});

export const LEGAL_BLOCKS = { legalHeader, legalText, smsTerms, smsPrivacy };

const TEL = "[(425) 610-0241](tel:+14256100241)";
const MAIL = "[hello@cleaningparadisellc.com](mailto:hello@cleaningparadisellc.com)";

export const TERMS_INTRO = `These terms apply to your use of the Cleaning Paradise LLC website and to quote requests submitted through it. By using the site, you agree to them.

## Quotes & bookings

Submitting a form is a request for a quote, not a confirmed booking or binding contract. We confirm pricing, scope and scheduling with you directly before any work begins.

## Scheduling & cancellations

Please give at least 24 hours' notice to reschedule or cancel at no charge. Late cancellations (within 24 hours) may incur a fee to cover reserved time.

## Satisfaction

If you're not satisfied, contact us within 24 hours and describe the issue and we'll return to address it at no extra cost.

## Accuracy of information

We aim to keep the site accurate and up to date, but content is provided “as is” and may change without notice.`;

export const TERMS_CONTACT = `## Contact

Questions about these terms? Email ${MAIL} or call ${TEL}.`;

export const PRIVACY_INTRO = `Cleaning Paradise LLC (“we,” “us”) provides residential and commercial cleaning services in the greater Seattle area. This policy explains what information we collect through this website and how we use it.

## Information we collect

When you submit a quote or contact form, we collect the details you provide: your name, email address, phone number, service address, the services you're interested in, scheduling preferences, and any notes you add. We only collect what you choose to send us.

## How we use it

We use your information to respond to your request, prepare a quote, schedule and deliver cleaning services, and follow up about your inquiry. We do not sell your personal information.`;

export const PRIVACY_REST = `## Cookies & analytics

We use a small number of functional cookies — for example, to remember whether you've turned on background music. These are not used for advertising.

To understand how our website is used, we measure visits with our own cookie-free analytics: the pages viewed, how long they stay open, the referring website, your approximate city (from your connection), your device type and browser, and whether a form was sent or a phone number tapped. Your IP address is only used, together with your browser, to create a daily anonymous identifier that changes every day; it is not stored, and this data is never used to identify you or shared with anyone. We keep it for up to 90 days.

We also use Google Analytics, which may set cookies to measure visits. You can learn how Google uses this data at policies.google.com/technologies/partner-sites.

## Data retention & security

Lead information is stored securely and kept only as long as needed to serve you and for reasonable business records. We take commercially reasonable steps to protect it.

## Your choices

You can ask us to access, correct or delete the personal information you've submitted. Contact us and we'll handle your request.

## Contact

Questions about this policy? Email ${MAIL} or call ${TEL}.`;
