import { Link } from "@tanstack/react-router";
import { SimpleMarkdown } from "@/components/SimpleMarkdown";
import type { BlockProps } from "@/lib/page-blocks";

// Bloques de las páginas legales. Mismo ancho y tipografía que tenían Privacy y Terms.
const DOC = "mx-auto mt-6 flex max-w-[760px] flex-col gap-6 px-6 text-[15.5px] leading-[1.75] text-ink-600 [&_h2]:mt-4 [&_h2]:text-[20px] [&_h2]:font-semibold [&_h2]:text-ink-900 [&_a]:font-medium [&_a]:text-pink-500 [&_a]:underline";

export function LegalHeader({ p }: { p: BlockProps<"legalHeader"> }) {
	return (
		<div className="mx-auto max-w-[760px] px-6 pt-[clamp(120px,12vw,160px)]">
			<h1 className="mb-3 font-heading text-[clamp(34px,5vw,52px)] leading-[1.1] font-normal tracking-[-0.02em] text-ink-900">{p.title}</h1>
			<p className="mb-10 text-sm text-ink-500">Last updated: {p.updated}</p>
		</div>
	);
}

export function LegalText({ p }: { p: BlockProps<"legalText"> }) {
	return (
		<div className={DOC}>
			<SimpleMarkdown text={p.text} />
		</div>
	);
}

/** FIJO: términos del programa de SMS y guion de consentimiento aprobados por Twilio (A2P 10DLC). */
export function SmsTerms() {
	return (
		<div className={DOC}>
				<h2 id="sms" className="scroll-mt-32">
				Text message terms: Cleaning Paradise Notifications
			</h2>
			<ul className="flex flex-col gap-3 [&_strong]:font-semibold [&_strong]:text-ink-900">
				<li>
					<strong>Program.</strong> Cleaning Paradise LLC provides recurring automated service texts:
					booking confirmations, visit reminders, invoices, invoice reminders and payment receipts.
					This program does not send marketing messages.
				</li>
				<li>
					<strong>How you join.</strong> Enter your mobile number and select the optional, unchecked
					SMS consent box on our request form before submitting, or expressly agree after our office
					reads the full <a href="#sms-consent">consent script below</a>. Giving us a phone number,
					requesting a quote or signing a service agreement alone does not enroll you. Consent is
					optional and is not a condition of purchase.
				</li>
				<li>
					<strong>Enrollment confirmation.</strong> After enrollment in the active program, you
					receive a confirmation text identifying Cleaning Paradise, message frequency, possible
					charges, and HELP and STOP instructions.
				</li>
				<li>
					<strong>Frequency and cost.</strong> Message frequency varies with your cleaning services
					and billing activity. Message and data rates may apply.
				</li>
				<li>
					<strong>Help.</strong> Reply <strong>HELP</strong> for help. You may also call or text{" "}
					<a href="tel:+14256100241">(425) 610-0241</a> or email{" "}
					<a href="mailto:hello@cleaningparadisellc.com">hello@cleaningparadisellc.com</a>.
				</li>
				<li>
					<strong>Opt out.</strong> Reply <strong>STOP</strong> at any time to stop receiving texts
					from this program. We send one opt-out confirmation, after which no further program
					messages are sent unless you re-enroll. Reply <strong>START</strong> or{" "}
					<strong>UNSTOP</strong> to re-enroll.
				</li>
				<li>
					<strong>Replies.</strong> Ordinary replies to the notification number are not read by
					staff. The service processes HELP, STOP and reenrollment keywords. For a person, call or
					text <a href="tel:+14256100241">(425) 610-0241</a>.
				</li>
				<li>
					<strong>Carriers.</strong> Carriers are not liable for any delayed or undelivered messages.
				</li>
				<li>
					<strong>Privacy.</strong> See our <Link to="/privacy">Privacy Policy</Link>. Mobile
					information and SMS consent are not sold or shared with third parties or affiliates for
					marketing or promotional purposes.
				</li>
			</ul>

			<h2 id="sms-consent" className="scroll-mt-32">
				Phone and in-person SMS consent script
			</h2>
			<p>
				The staff member confirms the customer&apos;s mobile number, reads the entire script and asks
				for an explicit yes or no:
			</p>
			<blockquote className="border-l-4 border-pink-200 pl-4 italic">
				May Cleaning Paradise LLC send you automated text messages at your mobile number for booking
				confirmations, visit reminders, invoices, invoice reminders and payment receipts? Message
				frequency varies. Message and data rates may apply. Reply HELP for help or call (425)
				610-0241. Reply STOP to opt out. Consent is optional and is not a condition of purchase. Our
				SMS terms are at cleaningparadisellc.com/terms#sms and our privacy policy is at
				cleaningparadisellc.com/privacy. After enrollment, you will receive a confirmation text. Do
				you agree?
			</blockquote>
			<p>
				Only an explicit affirmative answer is recorded as consent. Staff retain the response, mobile
				number, date, method and disclosure version. A refusal or lack of an answer does not enroll
				the customer. A general service agreement is not SMS consent.
			</p>

		</div>
	);
}

/** FIJO: sección de SMS de la política de privacidad, aprobada por Twilio. */
export function SmsPrivacy() {
	return (
		<div className={DOC}>
				<h2>Text messages: Cleaning Paradise Notifications</h2>
			<p>
				Cleaning Paradise LLC collects your mobile number and your affirmative SMS consent to send
				automated service messages about booking confirmations, visit reminders, invoices, invoice
				reminders and payment receipts. We retain the consent response and available records of when
				and how you agreed, including the disclosure version. We do not send marketing messages
				through this program.
			</p>
			<p>
				Message frequency varies with your cleaning services and billing activity. Message and data
				rates may apply. Consent is optional and is not a condition of purchase. Reply HELP for help
				or call or text <a href="tel:+14256100241">(425) 610-0241</a>. Reply STOP to opt out.
			</p>
			<p>
				We never sell, rent or share your mobile number, or your text-message opt-in and consent,
				with third parties or affiliates for their marketing or promotional purposes. Text-messaging
				opt-in data and consent are not shared with any third party. Everything else this policy says
				about sharing information excludes them.
			</p>
			<p>
				See the <Link to="/terms" hash="sms">Cleaning Paradise Notifications SMS terms</Link> for the
				program description and consent process.
			</p>

		</div>
	);
}
