import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { PrivacyBadges } from "@/components/privacy-badges";
import { copy } from "@/lib/copy";

const UPDATED = "November 28, 2026";
const mail = copy.contactEmail;

const h2 = "mt-12 text-[22px] leading-[1.25] tracking-[-.4px]";
const p = "mt-3 text-[14px] leading-[1.75] text-muted";
const link = "text-ink underline decoration-pill-line underline-offset-4 hover:decoration-ink";
const li = "text-[14px] leading-[1.7] text-muted";

// Co-founders accountable for privacy. A blank name is not shown.
const privacyContacts = [
  { name: "Nonit Gupta", title: "Co-Founder", email: "nonit@ophi.app" },
];

// Public: PIPEDA openness and the PHIPA written statement require this to be readable without a code.
export function PrivacyNotice() {
  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-8 text-[12px]">
        <ol className="flex flex-wrap gap-x-2 text-muted">
          <li><Link href="/" className="hover:underline">Ophi</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page">Privacy</li>
        </ol>
      </nav>

      <h1 className="text-[34px] leading-[1.1] tracking-[-1.2px] sm:text-[42px]">Privacy Notice</h1>
      <p className={p}>Last updated {UPDATED}.</p>
      <div className="mt-5"><PrivacyBadges /></div>
      <section id="compliance-status" className="mt-8 rounded-[8px] bg-sage p-6" aria-labelledby="status-title">
        <h2 id="status-title" className="text-[22px] leading-tight">About these badges</h2>
        <p className={p}>Ophi is built with PIPEDA and PHIPA requirements in mind. The badges are our own statement, not a certification or independent audit.</p>
      </section>

      <h2 className={h2}>Notice to callers</h2>
      <p className={p}>When you call a dental clinic that uses Ophi, an AI assistant may answer. The clinic is responsible for your health information. Ophi handles it for the clinic.</p>
      <p className={p}><strong className="font-medium text-ink">What is used.</strong> What you say, your telephone number, your name and date of birth, appointment details and any health or insurance details you give.</p>
      <p className={p}><strong className="font-medium text-ink">Why.</strong> To find, book, change or cancel visits, and to take messages for the clinic. We do not sell it or use it for advertising.</p>
      <p className={p}><strong className="font-medium text-ink">Who handles it.</strong> The clinic’s staff, Ophi, and service providers for telephone, hosting, speech and language processing.</p>
      <p className={p}><strong className="font-medium text-ink">Where.</strong> It may be processed outside Canada but is not stored there. While it is abroad, courts, law enforcement and national security authorities there may be able to access it.</p>
      <p className={p}><strong className="font-medium text-ink">How long.</strong> A request waiting for staff expires after 24 hours and is removed about an hour after it is handled. The clinic’s own records follow the clinic’s rules.</p>
      <p className={p}><strong className="font-medium text-ink">Protection.</strong> Encrypted connections, restricted staff access and staff approval before any change to clinic records.</p>
      <p className={p}><strong className="font-medium text-ink">Your choice.</strong> You can ask for a member of staff or contact the clinic another way. Processing may already have begun when you ask. You can withdraw consent by telling the clinic.</p>

      <h2 className={h2}>Access, correction and complaints</h2>
      <p className={p}>To see or correct your health information, ask your clinic. It generally must respond within 30 days, subject to extensions. Ophi helps the clinic and passes on any request we receive as soon as possible.</p>
      <p className={p}>To ask a question or complain about Ophi, contact our privacy contact below. We record each complaint, investigate it and tell you the outcome.</p>
      <p className={p}>You may also complain to the <a className={link} href="https://www.ipc.on.ca">Information and Privacy Commissioner of Ontario</a> (2 Bloor Street East, Suite 1400, Toronto, Ontario M4W 1A8) or the <a className={link} href="https://www.priv.gc.ca">Office of the Privacy Commissioner of Canada</a> (30 Victoria Street, Gatineau, Quebec K1A 1H3).</p>

      <h2 className={h2}>Website and waitlist</h2>
      <p className={p}><strong className="font-medium text-ink">Information collected and purposes.</strong> The Website collects the following information.</p>
      <ul className="mt-3 grid list-disc gap-2 pl-5">
        <li className={li}><strong className="font-medium text-ink">Access request:</strong> an email address and, optionally, clinic software. The request is emailed to our team. Marketing updates are a separate, optional choice.</li>
        <li className={li}><strong className="font-medium text-ink">Film page:</strong> where a visitor provides a name or telephone number, we email it to our team so that a team member can follow up. It is not added to the mailing list record.</li>
        <li className={li}><strong className="font-medium text-ink">Analytics:</strong> website analytics is currently disabled. Hosting and network logs may still process connection information.</li>
        <li className={li}><strong className="font-medium text-ink">Network address:</strong> an IP address is held in server memory to limit repeated form submissions in a one-minute window; expired entries are removed on a subsequent request or instance termination.</li>
      </ul>
      <p className={p}>Patient or health information should not be entered into any form on the Website or sent by email to {mail}. The Website is not designed to receive or hold it.</p>
      <p className={p}><strong className="font-medium text-ink">Service providers.</strong> Our website email provider sends requests and emails and stores mailing list contacts; the team inbox also receives requests and a record of marketing choices. A hosting provider serves the Website. These providers are US-based; website information may be processed and stored in the United States.</p>
      <p className={p}><strong className="font-medium text-ink">Your choices.</strong> Requesting access does not require marketing consent. To withdraw marketing consent, reply “unsubscribe” or email <a className={link} href={`mailto:${mail}`}>{mail}</a>. For website information Ophi controls, contact us to request access, correction or deletion, where applicable. Under PIPEDA, the usual response period is 30 days, subject to applicable extensions and exceptions. You may complain to the Office of the Privacy Commissioner of Canada.</p>

      <h2 className={h2}>Privacy contact</h2>
      <p className={p}>Ophi’s co-founders are accountable for privacy at Ophi and receive access requests and complaints: <a className={link} href={`mailto:${mail}`}>{mail}</a>.</p>
      <ul className="mt-3 grid gap-2">
        {privacyContacts.filter((c) => c.name).map((c) => (
          <li key={c.name} className={li}>{c.name}, {c.title}: <a className={link} href={`mailto:${c.email}`}>{c.email}</a></li>
        ))}
      </ul>

      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebPage", name: "Ophi: Privacy Notice", url: "https://ophi.app/privacy", inLanguage: "en-CA" }} />
    </>
  );
}
