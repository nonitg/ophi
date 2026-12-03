import type { Metadata } from "next";
import Link from "next/link";
import { CopyEmail } from "@/components/copy-email";
import { Icon, type IconName } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { primaryPill } from "@/components/pill";
import { Reveal } from "@/components/reveal";
import { SectionHead } from "@/components/section-head";
import { Thread, type ThreadStep } from "@/components/thread";
import { body, caption, card, display, frame, lede, section, small, title, well } from "@/components/type";
import { copy } from "@/lib/copy";

export const metadata: Metadata = {
  title: "Privacy at Ophi",
  description: "How Ophi protects patients and clinics: AI disclosed on every call, identity checked first, staff approve every change, nothing sold.",
  alternates: { canonical: "/privacy" },
};

const UPDATED = "December 3, 2026";

// The laws and guidance Ophi is built around. Our own standard, not a certification: the note under them says so.
const standards: { name: string; note: string; icon: IconName }[] = [
  { name: "Built for PHIPA", note: "Ontario’s health privacy law", icon: "shield" },
  { name: "Built for PIPEDA", note: "Canada’s private-sector privacy law", icon: "shield" },
  { name: "RCDSO AI guidance", note: "Ontario’s rules for AI in dentistry", icon: "shield" },
  { name: "Built in Canada", note: "For Canadian clinics and patients", icon: "leaf" },
];

// One call, start to finish: where each safeguard sits.
const call: ThreadStep[] = [
  { label: "Ophi says it’s an AI assistant", note: "First words", state: "done" },
  { label: "Caller’s identity checked", note: "Before any detail", state: "done" },
  { label: "Request waits for your team", note: "Your call", state: "waiting", next: true },
  { label: "Saved to your records", note: "Only once approved", state: "planned" },
];

const promises: { icon: IconName; name: string; text: string }[] = [
  { icon: "speech", name: "Callers know it’s AI", text: "Every call opens with Ophi introducing itself as the clinic’s AI assistant. Anyone can ask for a person at any time." },
  { icon: "person", name: "Identity before information", text: "Ophi confirms the caller’s name, date of birth and phone number before it shares a single appointment detail." },
  { icon: "check", name: "Your team decides", text: "Ophi prepares the change; your staff approve it. Nothing in your schedule moves until someone on your team says yes." },
  { icon: "records", name: "Only what the task needs", text: "Ophi reads just the details a booking needs, when it needs them. It doesn’t build its own copy of your patient records." },
  { icon: "wave", name: "No recordings, short memory", text: "Patient calls aren’t recorded. A request waiting for your team clears within a day, and about an hour after it’s handled." },
  { icon: "lock", name: "Never sold, never for training", text: "Patient information serves your clinic’s work alone. We never sell it, never use it for advertising and never train AI models on it." },
];

const clinic = [
  "Your patient records stay in your own system",
  "Every change waits for your team’s approval",
  "Each team member signs in with their own login",
  "Every connection to Ophi is encrypted",
  "If anything goes wrong, you hear from us within 72 hours",
];

const details: { q: string; a: string }[] = [
  { q: "What Ophi handles", a: "What callers say, their phone number, name and date of birth, appointment details, and anything else they choose to share, such as insurance details." },
  { q: "Why", a: "To book, change or cancel visits and to take messages for the clinic. Nothing else." },
  { q: "Who handles it", a: "Your clinic’s team, Ophi, and the service providers that carry the call, host the service and turn speech into text and back." },
  { q: "Where", a: "Patient records stay in your clinic’s own system. Some real-time processing of a call may take place outside Canada." },
  { q: "Website visitors", a: "Asking for early access shares your email and, if you like, your clinic software, so we can write to you. Page visits are counted without cookies. Nothing is sold, and every email lets you unsubscribe." },
  { q: "Your rights", a: "Patients can ask their clinic to see or correct their information. Anyone can write to us with a question or complaint, or contact the Information and Privacy Commissioner of Ontario or the Office of the Privacy Commissioner of Canada." },
];

// A marketing page for clinic owners: the promises up front, the legal essentials short and plain at the end.
export default function Privacy() {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="sticky top-0 z-30 bg-paper/95 backdrop-blur-md">
        <div className={`${frame} flex h-[76px] items-center justify-between gap-6 phone:h-16`}>
          <Link className="text-[34px] leading-none font-[650] tracking-[-2.6px] phone:text-[30px]" href="/" aria-label="Ophi home" translate="no">ophi<span className="text-orange" aria-hidden="true">.</span></Link>
          <Link className={`${primaryPill({ size: "lead" })} h-11 gap-3 phone:h-10 phone:px-4 phone:text-[14px]`} href="/#join">{copy.cta}<Icon name="arrow" className="size-[18px] phone:hidden" /></Link>
        </div>
      </header>

      <main id="main" className="flex-1">
        <section className={`${frame} grid grid-cols-[minmax(0,1fr)_minmax(0,500px)] items-center gap-x-[clamp(32px,5vw,80px)] gap-y-12 pt-[clamp(40px,6vw,96px)] tablet:grid-cols-1 phone:pt-8`} aria-labelledby="privacy-title">
          <div className="motion-safe:animate-[arrive_.8s_var(--ease-out)_both]">
            <p className="flex items-center gap-2 text-[15px] text-muted"><Icon name="shield" className="size-[18px] text-orange" />Privacy at Ophi</p>
            <h1 id="privacy-title" className={`${display} mt-5`}>Patient trust, built&nbsp;in.</h1>
            <p className={`${lede} mt-7 max-w-[32em]`}>Ophi answers your clinic’s phone and handles patient details all day. Here is how we keep them safe, in plain words.</p>
            <p className={`${caption} mt-6`}>Updated {UPDATED}</p>
          </div>
          <div className={`${card} p-8 motion-safe:animate-[arrive_.8s_.12s_var(--ease-out)_both] phone:p-6`}>
            <p className={title}>Every call, the same safeguards</p>
            <Thread steps={call} className="mt-7" />
          </div>
        </section>

        <section className={`${frame} pt-[clamp(56px,6vw,88px)]`} aria-labelledby="standards-title">
          <h2 id="standards-title" className="sr-only">Standards Ophi is built for</h2>
          <ul data-reveal className="grid grid-cols-4 gap-3.5 tablet:grid-cols-2 narrow:grid-cols-1">
            {standards.map(({ name, note, icon }) => (
              <li key={name} className={`${card} flex items-center gap-4 p-5 phone:rounded-[20px]`}>
                <span className="grid size-12 flex-none place-items-center rounded-full bg-ink text-paper"><Icon name={icon} className="size-[22px]" /></span>
                <span className="grid gap-0.5">
                  <span className="text-[17px] leading-[1.25] font-medium text-ink">{name}</span>
                  <span className={caption}>{note}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className={`${caption} mt-4`}>Our own standard, built into how Ophi works. Not a third-party certification.</p>
        </section>

        <section className={`${frame} ${section}`} aria-labelledby="promises-title">
          <SectionHead id="promises-title" title="Six promises to every caller." lede="The same rules hold on every call, at every clinic, whatever time it rings." />
          <ul className="mt-14 grid grid-cols-3 gap-3.5 tablet:grid-cols-2 phone:mt-10 narrow:grid-cols-1">
            {promises.map(({ icon, name, text }) => (
              <li key={name} data-reveal className={`${card} p-8 phone:p-6`}>
                <span className="grid size-12 place-items-center rounded-full bg-sage text-ink"><Icon name={icon} className="size-[22px]" /></span>
                <h3 className={`${title} mt-6`}>{name}</h3>
                <p className={`${body} mt-3 text-ink-soft`}>{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className={`${frame} ${section}`} aria-labelledby="clinic-title">
          <div data-reveal className={`${card} grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-16 gap-y-10 p-[clamp(32px,4.5vw,64px)] tablet:grid-cols-1 phone:p-6`}>
            <div>
              <h2 id="clinic-title" className="font-serif text-[length:clamp(30px,3vw,44px)] leading-[1.08] tracking-[-.03em]">Your clinic stays in charge.</h2>
              <p className={`${body} mt-5 text-ink-soft`}>Your clinic is the custodian of its patients’ information. Ophi works only on your instructions, as your agent, and only for your clinic. Your information is never combined with another clinic’s.</p>
              <p className={`${body} mt-4 text-ink-soft`}>Ending is just as simple: point your phone line back and disconnect Ophi from your records.</p>
            </div>
            <ul className={`${well} grid content-start gap-4 p-7 phone:p-5`}>
              {clinic.map((line) => (
                <li key={line} className={`${body} flex items-start gap-3.5`}>
                  <span className="mt-[3px] grid size-[22px] flex-none place-items-center rounded-full bg-ink text-paper"><Icon name="check" className="size-3.5" /></span>
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={`${frame} ${section}`} aria-labelledby="details-title">
          <SectionHead id="details-title" title="The details, briefly." lede="What Ophi handles, why, and what you can ask of us." />
          <dl data-reveal className="mt-14 grid grid-cols-2 gap-x-16 tablet:grid-cols-1 phone:mt-10">
            {details.map(({ q, a }) => (
              <div key={q} className="grid grid-cols-[170px_minmax(0,1fr)] gap-x-6 gap-y-1.5 border-t border-line py-6 phone:grid-cols-1">
                <dt className="text-[17px] font-medium text-ink">{q}</dt>
                <dd className={`${small} text-ink-soft`}>{a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={`${frame} ${section} pb-[clamp(64px,7vw,104px)] phone:pb-16`} aria-labelledby="contact-title">
          <div data-reveal className={`${well} flex flex-wrap items-center justify-between gap-8 p-[clamp(28px,4vw,56px)] phone:p-6`}>
            <div className="max-w-[560px]">
              <h2 id="contact-title" className="font-serif text-[length:clamp(28px,2.6vw,38px)] leading-[1.1] tracking-[-.03em]">Questions about privacy?</h2>
              <p className={`${body} mt-4 text-ink-soft`}>Nonit Gupta, co-founder, is accountable for privacy at Ophi. Write to us and a founder will answer. Please leave patient details out of email.</p>
            </div>
            <CopyEmail email={copy.contactEmail} />
          </div>
        </section>
      </main>

      <footer className={`${frame} flex min-h-[80px] flex-wrap items-center justify-between gap-4 py-5 text-[14px] text-muted`}>
        <span className="flex items-center gap-1.5">© {new Date().getFullYear()} Ophi<span aria-hidden="true">·</span><Icon name="leaf" className="size-4 flex-none" />{copy.madeIn}</span>
        <Link className="inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-ink hover:bg-ink/5" href="/">Back to ophi.app<Icon name="arrow" className="size-4" /></Link>
      </footer>
      <Reveal />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "WebPage", name: "Privacy at Ophi", url: "https://ophi.app/privacy", inLanguage: "en-CA" }} />
    </div>
  );
}
