import type { Metadata } from "next";
import Link from "next/link";
import { Icon, type IconName } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { primaryPill } from "@/components/pill";
import { body, caption, frame, heading, lede, title } from "@/components/type";
import { copy } from "@/lib/copy";

export const metadata: Metadata = {
  title: "Privacy at Ophi",
  description: "How Ophi protects patient information: callers know it’s AI, identity is checked first, staff approve every change, nothing is sold.",
  alternates: { canonical: "/privacy" },
};

const UPDATED = "December 3, 2026";

// Our own commitment, not a certification: the line under the badges says so.
const badges: { label: string; icon: IconName }[] = [
  { label: "Built for PHIPA", icon: "check" },
  { label: "Built for PIPEDA", icon: "check" },
  { label: "Built in Canada", icon: "leaf" },
];

const promises = [
  { name: "Callers always know it’s Ophi.", text: "Every call starts with Ophi saying it’s the clinic’s AI assistant. Callers can ask for a person at any time." },
  { name: "We check who’s calling.", text: "Ophi confirms the caller’s name, birth date and phone number before sharing any appointment details." },
  { name: "Your team approves every change.", text: "Nothing in your schedule changes until someone at your clinic says yes." },
  { name: "We don’t record patient calls.", text: "Booking requests are deleted within a day." },
  { name: "Your records stay with you.", text: "Ophi looks up only what it needs to book a visit, and doesn’t keep its own copy." },
  { name: "We never sell patient information.", text: "We never use it for ads or to train AI." },
];

const details = [
  { name: "What we collect", text: "What callers tell us: their name, birth date, phone number and the visit they want." },
  { name: "Who sees it", text: "Your clinic’s staff and Ophi. We use a few trusted services to run phone calls, and some of them are outside Canada." },
  { name: "If something goes wrong", text: "We tell your clinic within 72 hours." },
  { name: "On this website", text: "If you sign up, we keep your email to send you updates. You can unsubscribe any time. Visits are counted without cookies." },
  { name: "Your rights", text: "Patients can ask their clinic to see or fix their information. Anyone can also complain to Ontario’s or Canada’s privacy commissioner." },
];

const mail = copy.contactEmail;
const link = "text-ink underline decoration-pill-line underline-offset-4 hover:decoration-ink";

// For clinic owners: a few plain promises, then the essentials. Detailed terms are shared with each pilot clinic.
export default function Privacy() {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="sticky top-0 z-30 bg-paper/95 backdrop-blur-md">
        <div className={`${frame} flex h-[76px] items-center justify-between gap-6 phone:h-16`}>
          <Link className="text-[34px] leading-none font-[650] tracking-[-2.6px] phone:text-[30px]" href="/" aria-label="Ophi home" translate="no">ophi<span className="text-orange" aria-hidden="true">.</span></Link>
          <Link className={`${primaryPill({ size: "lead" })} h-11 gap-3 phone:h-10 phone:px-4 phone:text-[14px]`} href="/#join">{copy.cta}<Icon name="arrow" className="size-[18px] phone:hidden" /></Link>
        </div>
      </header>

      <main id="main" className={`${frame} flex-1 pt-[clamp(40px,6vw,88px)] pb-[clamp(64px,7vw,104px)]`}>
        <div className="max-w-[760px]">
          <h1 className={heading}>Privacy at Ophi</h1>
          <p className={`${lede} mt-6`}>Ophi answers the phone for dental clinics. Here’s how we protect your patients’ information.</p>

          <ul className="mt-8 flex flex-wrap gap-2.5" aria-label="Privacy laws Ophi is built for">
            {badges.map(({ label, icon }) => (
              <li key={label} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-pill-line px-4 text-[15px] text-ink">
                <Icon name={icon} className="size-4 text-ink" />{label}
              </li>
            ))}
          </ul>
          <p className={`${caption} mt-3`}>Our own commitment, not a third-party certification.</p>

          <h2 className={`${title} mt-16`}>Our promises</h2>
          <ul className="mt-4">
            {promises.map(({ name, text }) => (
              <li key={name} className={`${body} border-b border-line py-4 last:border-0`}>
                <strong className="font-medium text-ink">{name}</strong> <span className="text-ink-soft">{text}</span>
              </li>
            ))}
          </ul>

          <h2 className={`${title} mt-14`}>The details</h2>
          <dl className="mt-4">
            {details.map(({ name, text }) => (
              <div key={name} className="grid grid-cols-[200px_minmax(0,1fr)] gap-x-6 gap-y-1 border-b border-line py-4 last:border-0 phone:grid-cols-1">
                <dt className={`${body} font-medium text-ink`}>{name}</dt>
                <dd className={`${body} text-ink-soft`}>{text}</dd>
              </div>
            ))}
          </dl>

          <h2 className={`${title} mt-14`}>Questions?</h2>
          <p className={`${body} mt-4 text-ink-soft`}>Write to <a className={link} href={`mailto:${mail}`}>{mail}</a>. Nonit Gupta, co-founder, is responsible for privacy at Ophi. Please don’t put patient details in email.</p>
          <p className={`${caption} mt-10`}>Updated {UPDATED}</p>
        </div>
      </main>

      <footer className={`${frame} flex min-h-[80px] flex-wrap items-center justify-between gap-4 py-5 text-[14px] text-muted`}>
        <span className="flex items-center gap-1.5">© {new Date().getFullYear()} Ophi<span aria-hidden="true">·</span><Icon name="leaf" className="size-4 flex-none" />{copy.madeIn}</span>
        <Link className="inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-ink hover:bg-ink/5" href="/">Back to ophi.app<Icon name="arrow" className="size-4" /></Link>
      </footer>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebPage", name: "Privacy at Ophi", url: "https://ophi.app/privacy", inLanguage: "en-CA" }} />
    </div>
  );
}
