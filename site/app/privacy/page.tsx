import type { Metadata } from "next";
import { cookies } from "next/headers";
import { PrivacyNotice } from "@/components/privacy-notice";
import { PrivacyPolicy } from "@/components/privacy-policy";
import { copy } from "@/lib/copy";
import { COOKIE, isUnlocked } from "@/lib/privacy-gate";
import { unlock } from "./actions";

export const metadata: Metadata = {
  title: "Ophi: Privacy",
  description: "How Ophi handles caller and website information, and how to reach us about it.",
  alternates: { canonical: "/privacy" },
};

const MESSAGES: Record<string, string> = {
  wrong: "That code is not right.",
  slow: "Too many attempts. Try again in a minute.",
};

// The notice is public. The clinic detail is rendered on the server only after the code checks out.
export default async function Privacy({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const unlocked = isUnlocked((await cookies()).get(COOKIE)?.value);
  const message = MESSAGES[(await searchParams).error ?? ""];
  return (
    <main className="mx-auto w-full max-w-2xl px-6 py-12 sm:py-16">
      <PrivacyNotice />
      {unlocked ? <PrivacyPolicy /> : (
        <section className="mt-12 max-w-sm" aria-labelledby="locked-title">
          <h2 id="locked-title" className="text-[22px] leading-tight">Detail for clinics</h2>
          <p className="mt-3 text-[14px] leading-[1.7] text-muted">Enter the access code we gave you. To ask for one, email {copy.contactEmail}.</p>
          <form action={unlock} className="mt-4 grid gap-3">
            <label className="text-[13px] text-ink" htmlFor="code">Access code</label>
            <input id="code" name="code" type="password" required autoComplete="off" className="min-h-11 rounded-[8px] border border-ink/20 px-3 text-ink" />
            {message && <p role="alert" className="text-[13px] text-ink">{message}</p>}
            <button type="submit" className="min-h-11 rounded-full border border-ink/20 text-[14px] text-ink hover:bg-ink/5">Open</button>
          </form>
        </section>
      )}
    </main>
  );
}
