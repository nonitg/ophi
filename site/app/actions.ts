"use server";

import { createHash } from "node:crypto";
import { after } from "next/server";
import { Resend } from "resend";
import { confirmationEmail } from "@/lib/confirmation-email";
import { copy } from "@/lib/copy";
import { clientIp, rateLimited } from "@/lib/rate-limit";
import { parseSubscription } from "@/lib/subscribe";

export type SubscribeState =
  | { status: "idle" }
  | { status: "ok" }
  | { status: "error"; message: string; field?: "email" };

const SAVE_FAILED: SubscribeState = { status: "error", message: "We couldn't save that just now. Try again in a moment." };

export async function subscribe(_prev: SubscribeState, form: FormData): Promise<SubscribeState> {
  const parsed = parseSubscription(form);
  if (!parsed.ok) return { status: "error", message: parsed.error, field: "email" };
  // Bots get the same success screen as people, so they learn nothing.
  if (parsed.bot) return { status: "ok" };

  if (rateLimited(await clientIp())) {
    return { status: "error", message: "Too many attempts from this connection. Try again in a minute." };
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    if (process.env.NODE_ENV !== "production") {
      return { status: "ok" };
    }
    return { status: "error", message: "Signups are not open yet. Try again later." };
  }

  const resend = new Resend(apiKey);
  const marketing = form.get("marketing") === "yes";
  const { error: noteError } = await resend.emails.send({
    from: "Ophi website <site@updates.ophi.app>",
    to: copy.contactEmail,
    replyTo: parsed.email,
    subject: "Website access request",
    text: [
      `Email: ${parsed.email}`,
      ...(parsed.pms ? [`Clinic software: ${parsed.pms}`] : []),
      `Marketing opt-in: ${marketing ? "yes" : "no"}`,
      ...(marketing ? [`Consent: I’d like occasional emails about Ophi’s launch and progress. (website-marketing-v1)`, `Recorded: ${new Date().toISOString()}`] : []),
    ].join("\n"),
  });
  if (noteError) return SAVE_FAILED;
  if (!marketing) return { status: "ok" };

  const lookup = await resend.contacts.get({ email: parsed.email });
  // A form submission cannot verify ownership of an unsubscribed address.
  if (lookup.data?.unsubscribed) {
    return { status: "ok" };
  }

  const contact = { email: parsed.email, unsubscribed: false };
  let { error } = await resend.contacts.create({
    ...contact,
    properties: parsed.pms ? { pms: parsed.pms } : undefined,
  });
  // The software answer is a nice-to-have; never lose the signup over it (e.g. property not yet defined in Resend).
  if (error && parsed.pms && !/already|exist/i.test(error.message)) {
    console.error("[subscribe] resend rejected pms property, retrying without it");
    ({ error } = await resend.contacts.create(contact));
  }

  // An address already on the list is a success from the reader's side.
  if (error && !/already|exist/i.test(error.message)) {
    console.error("[subscribe] resend error");
    return SAVE_FAILED;
  }
  // Re-entering a listed address, anyone's, must not make Ophi email it again.
  // Any lookup failure other than "not found" counts as listed, so an unsure answer never sends.
  if (lookup.error?.name !== "not_found") return { status: "ok" };
  return welcome(resend, parsed.email);
}

// Sent after the response, so a slow or failed send never delays or loses the signup.
// The key (a hash, keeping the address out of it) stops racing double submits both sending. It holds for one minute,
// not the 24 h Resend remembers keys, so a later rejoin still gets its note.
function welcome(resend: Resend, email: string): SubscribeState {
  const minute = Math.floor(Date.now() / 60_000);
  const idempotencyKey = `welcome/${createHash("sha256").update(`${email}:${minute}`).digest("hex")}`;
  after(async () => {
    const { error } = await resend.emails.send(confirmationEmail(email), { idempotencyKey });
    if (error) console.error("[subscribe] welcome note failed");
  });
  return { status: "ok" };
}
