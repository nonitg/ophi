import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { CopyEmail } from "@/components/copy-email";
import { Icon, type IconName } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { primaryPill } from "@/components/pill";
import { Reveal } from "@/components/reveal";
import { SectionHead } from "@/components/section-head";
import { body, caption, display, frame, heading, lede, section, title, well } from "@/components/type";
import { copy } from "@/lib/copy";

export const metadata: Metadata = {
  title: "Privacy at Ophi",
  description: "How Ophi protects patients and clinics: callers know it’s AI, identity is checked first, staff approve every change, and patient information is never sold.",
  alternates: { canonical: "/privacy" },
};

const UPDATED = "December 3, 2026";
const mail = copy.contactEmail;
const link = "text-ink underline decoration-pill-line underline-offset-4 hover:decoration-ink";

// The laws and guidance Ophi is built around, shown as a quiet strip like a row of customer logos.
const standards = [
  { name: "PHIPA", note: "Ontario’s health privacy law" },
  { name: "PIPEDA", note: "Canada’s privacy law for businesses" },
  { name: "RCDSO", note: "Ontario’s rules for AI in dentistry" },
  { name: "Canada", note: "Made for Canadian clinics" },
];

const promises: { icon: IconName; name: string; text: string }[] = [
  { icon: "speech", name: "Callers know it’s AI", text: "Every call opens with Ophi introducing itself as the clinic’s AI assistant. Anyone can ask for a person at any time." },
  { icon: "person", name: "We check who’s calling", text: "Ophi confirms the caller’s name, birth date and phone number before it shares a single appointment detail." },
  { icon: "check", name: "Your team decides", text: "Ophi prepares the change and your staff approve it. Nothing in your schedule moves until someone at your clinic says yes." },
  { icon: "records", name: "Only what’s needed", text: "Ophi looks up just the details a booking needs, when it needs them. It doesn’t keep its own copy of your patient records." },
  { icon: "wave", name: "No recordings", text: "Patient calls aren’t recorded. Booking requests are cleared within a day, and about an hour after your team handles them." },
  { icon: "lock", name: "Never sold", text: "Patient information is used for your clinic’s work alone. Never sold, never used for ads, never used to train AI." },
];

const clinic = [
  "Your patient records stay in your own system",
  "Every change waits for your team’s approval",
  "Each team member signs in with their own login",
  "Every connection to Ophi is encrypted",
  "If anything goes wrong, you hear from us within 72 hours",
];

// The full policy, in plain words. Each entry is one numbered section with its own anchor.
const policy: { id: string; name: string; content: ReactNode }[] = [
  {
    id: "about", name: "About this policy",
    content: <>
      <p>Ophi is an AI assistant that answers the phone for dental clinics. It helps callers book, change and cancel visits, and takes messages for the clinic’s team.</p>
      <p>This policy explains what information Ophi handles when it answers a clinic’s phone, and when you visit ophi.app. It applies to callers, clinic teams and website visitors.</p>
    </>,
  },
  {
    id: "collect", name: "Information we handle",
    content: <>
      <p><strong>When Ophi answers a call:</strong></p>
      <ul>
        <li>The caller’s name, birth date and phone number</li>
        <li>The visit they want, and their upcoming appointments</li>
        <li>Anything else the caller chooses to share, such as insurance details or a message for the team</li>
      </ul>
      <p><strong>From your clinic:</strong> the names and logins of team members who use Ophi, and your clinic’s schedule, providers and visit types.</p>
      <p><strong>On our website:</strong> your email address and, if you choose, the software your clinic uses, when you ask for early access.</p>
    </>,
  },
  {
    id: "use", name: "How we use it",
    content: <>
      <ul>
        <li>To answer calls, check who’s calling and find available times</li>
        <li>To prepare bookings and messages for your team to approve</li>
        <li>To keep the service working, safe and secure</li>
        <li>To send website visitors the updates they asked for</li>
      </ul>
      <p>We never sell patient information, use it for advertising, use it to train AI models or combine it with another clinic’s information.</p>
    </>,
  },
  {
    id: "clinic", name: "Your clinic’s role",
    content: <>
      <p>Your clinic owns its patients’ information and decides how it is used. Ophi works only on your clinic’s instructions and only for your clinic.</p>
      <p>Patients who want to see or correct their records should contact their clinic. If we receive a request, we pass it to the clinic right away.</p>
    </>,
  },
  {
    id: "share", name: "Who we share it with",
    content: <>
      <ul>
        <li><strong>Your clinic’s team,</strong> who review and approve every request</li>
        <li><strong>Trusted service providers</strong> that carry phone calls, host our service and turn speech into text and back. They receive only what they need to do that job.</li>
        <li><strong>Authorities,</strong> only when the law requires it</li>
      </ul>
      <p>Some of our service providers are outside Canada, so parts of a call may be handled outside Canada while it is in progress.</p>
    </>,
  },
  {
    id: "keep", name: "How long we keep it",
    content: <>
      <ul>
        <li>Patient calls are not recorded.</li>
        <li>A booking request your team hasn’t handled is deleted after 24 hours.</li>
        <li>A request your team has handled is deleted about an hour later.</li>
        <li>Approved changes live in your clinic’s own records, under your clinic’s rules.</li>
        <li>Website email addresses are kept until you unsubscribe or ask us to delete them.</li>
      </ul>
    </>,
  },
  {
    id: "protect", name: "How we protect it",
    content: <>
      <ul>
        <li>Every connection to Ophi is encrypted.</li>
        <li>Each team member signs in with their own login.</li>
        <li>Callers’ identity is checked before any details are shared.</li>
        <li>Nothing changes in your records without your team’s approval.</li>
        <li>Only the people who need access to run the service have it.</li>
      </ul>
    </>,
  },
  {
    id: "incidents", name: "If something goes wrong",
    content: <>
      <p>If we learn that patient information may have been exposed, we will tell your clinic within 72 hours. We will share what we know, what we have done about it and when you will hear from us next.</p>
      <p>Your clinic can report a concern to us at any time at <a className={link} href={`mailto:${mail}?subject=Privacy%20concern`}>{mail}</a>. Please leave patient details out of email.</p>
    </>,
  },
  {
    id: "rights", name: "Your choices and rights",
    content: <>
      <ul>
        <li>Callers can ask to speak with a person at any time.</li>
        <li>Patients can ask their clinic to see or correct their information, or withdraw their consent.</li>
        <li>Website visitors can unsubscribe from any email, or ask us to see, correct or delete what we hold. We answer within 30 days.</li>
      </ul>
      <p>If you are not satisfied, you can contact the <a className={link} href="https://www.ipc.on.ca">Information and Privacy Commissioner of Ontario</a> or the <a className={link} href="https://www.priv.gc.ca">Office of the Privacy Commissioner of Canada</a>.</p>
    </>,
  },
  {
    id: "changes", name: "Changes to this policy",
    content: <p>When we change this policy, we update the “Last updated” date above. If a change affects information you have already given us, we will email you first.</p>,
  },
];

// For clinic owners: the promises up front, then the full policy in plain words.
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
        {/* The opening is centred: the promise, then the laws it rests on, set like a row of customer logos. */}
        <section className={`${frame} pt-[clamp(48px,7vw,112px)] phone:pt-10`} aria-labelledby="privacy-title">
          <div className="mx-auto grid max-w-[820px] justify-items-center text-center motion-safe:animate-[arrive_.8s_var(--ease-out)_both]">
            <p className="flex items-center gap-2 text-[15px] text-muted"><Icon name="shield" className="size-[18px] text-orange" />Privacy at Ophi</p>
            <h1 id="privacy-title" className={`${display} mt-5`}>Patient trust, built&nbsp;in.</h1>
            <p className={`${lede} mt-7 max-w-[30em]`}>Ophi answers your clinic’s phone and handles patient details every day. Here is how we keep them safe.</p>
          </div>
          <div className="mt-[clamp(48px,5vw,72px)] border-y border-line py-9 motion-safe:animate-[arrive_.8s_.12s_var(--ease-out)_both]">
            <h2 className={`${caption} text-center font-sans`}>Ophi is built around</h2>
            <ul className="mt-6 flex flex-wrap items-start justify-center gap-x-[clamp(32px,6vw,96px)] gap-y-8 phone:grid phone:grid-cols-2 phone:gap-x-4 phone:gap-y-7">
              {standards.map(({ name, note }) => (
                <li key={name} className="grid justify-items-center gap-1.5 text-center">
                  <span className="flex items-center gap-2 font-serif text-[length:clamp(30px,3vw,42px)] leading-none tracking-[-.03em] text-ink/80">{name === "Canada" && <Icon name="leaf" className="size-7 text-orange" />}{name}</span>
                  <span className="max-w-[180px] text-[14px] leading-[1.4] text-muted">{note}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={`${frame} ${section}`} aria-labelledby="promises-title">
          <SectionHead id="promises-title" title="Six promises to every caller." lede="The same rules hold on every call, at every clinic, at any hour." />
          <ul className="mt-14 grid grid-cols-3 gap-x-[clamp(32px,4vw,64px)] gap-y-12 tablet:grid-cols-2 phone:mt-10 phone:gap-y-9 narrow:grid-cols-1">
            {promises.map(({ icon, name, text }) => (
              <li key={name} data-reveal className="border-t border-line pt-7 phone:pt-6">
                <Icon name={icon} className="size-6 text-orange" />
                <h3 className={`${title} mt-5`}>{name}</h3>
                <p className={`${body} mt-3 text-ink-soft`}>{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className={`${frame} ${section}`} aria-labelledby="clinic-title">
          <div data-reveal className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-[clamp(40px,6vw,96px)] gap-y-10 tablet:grid-cols-1">
            <div>
              <h2 id="clinic-title" className={heading}>Your clinic stays in charge.</h2>
              <p className={`${lede} mt-6`}>Your clinic owns its patients’ information. Ophi works only on your instructions and only for your clinic, and your information is never mixed with another clinic’s.</p>
              <p className={`${body} mt-5 text-ink-soft`}>Stopping is just as simple: point your phone line back and disconnect Ophi from your records.</p>
            </div>
            <ul className="border-t border-line">
              {clinic.map((line) => (
                <li key={line} className={`${body} flex items-start gap-4 border-b border-line py-5 text-ink`}>
                  <span className="mt-[2px] grid size-[22px] flex-none place-items-center rounded-full bg-ink text-paper"><Icon name="check" className="size-3.5" /></span>
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={`${frame} ${section}`} aria-labelledby="policy-title">
          <SectionHead id="policy-title" title="Our privacy policy." lede="The full picture, in plain words: what we handle, why, who sees it and how long we keep it." />
          <p className={`${caption} mt-4`}>Last updated {UPDATED}</p>
          <div className="mt-14 grid grid-cols-[240px_minmax(0,1fr)] gap-x-[clamp(40px,6vw,96px)] tablet:grid-cols-1 phone:mt-10">
            {/* Contents stay in view beside the policy on wide screens; narrower screens read straight through. */}
            <nav aria-label="Policy sections" className="tablet:hidden">
              <ol className="sticky top-[108px] grid gap-1">
                {policy.map(({ id, name }, i) => (
                  <li key={id}><a href={`#${id}`} className="flex gap-3 rounded-full px-3 py-2 text-[15px] text-ink-soft transition-[background] hover:bg-ink/5 hover:text-ink"><span className="w-5 text-muted">{i + 1}</span>{name}</a></li>
                ))}
              </ol>
            </nav>
            <div data-reveal className="max-w-[760px] border-t border-line">
              {policy.map(({ id, name, content }, i) => (
                <article key={id} id={id} className="scroll-mt-[100px] border-b border-line py-9 phone:py-7">
                  <h3 className={title}><span className="mr-3 text-muted">{i + 1}.</span>{name}</h3>
                  <div className={`${body} mt-4 grid gap-3.5 text-ink-soft [&_li]:relative [&_li]:pl-6 [&_li]:before:absolute [&_li]:before:top-[.68em] [&_li]:before:left-1 [&_li]:before:size-1.5 [&_li]:before:rounded-full [&_li]:before:bg-orange [&_strong]:font-medium [&_strong]:text-ink [&_ul]:grid [&_ul]:gap-2.5`}>{content}</div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className={`${frame} ${section} pb-[clamp(64px,7vw,104px)] phone:pb-16`} aria-labelledby="contact-title">
          <div data-reveal className={`${well} flex flex-wrap items-center justify-between gap-8 p-[clamp(28px,4vw,56px)] phone:p-6`}>
            <div className="max-w-[560px]">
              <h2 id="contact-title" className="font-serif text-[length:clamp(28px,2.6vw,38px)] leading-[1.1] tracking-[-.03em]">Questions about privacy?</h2>
              <p className={`${body} mt-4 text-ink-soft`}>Nonit Gupta, co-founder, is responsible for privacy at Ophi. Write to us and a founder will answer. Please leave patient details out of email.</p>
            </div>
            <CopyEmail email={mail} />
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
