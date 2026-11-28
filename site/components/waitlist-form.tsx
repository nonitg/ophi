"use client";

import { useActionState, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { subscribe, type SubscribeState } from "@/app/actions";
import { copy } from "@/lib/copy";
import { Icon } from "@/components/icons";
import { PmsSelect } from "@/components/pms-select";
import { pill, pillIcon, pillTag, primaryPill } from "@/components/pill";

const initial: SubscribeState = { status: "idle" };

// The film page passes its own action and extra optional fields; the homepage uses the defaults.
export function WaitlistForm({ action: save = subscribe, children }: { action?: typeof subscribe; children?: ReactNode }) {
  const [state, action, pending] = useActionState(save, initial);
  const [email, setEmail] = useState("");
  const wrap = useRef<HTMLDivElement>(null);
  const formHeight = useRef(0);
  const emailInput = useRef<HTMLInputElement>(null);
  const success = useRef<HTMLDivElement>(null);
  const done = state.status === "ok";
  const failed = state.status === "error";
  const invalid = failed && state.field === "email";
  // Each submit result moves focus to where the reader must look next.
  useEffect(() => {
    if (state.status === "error") emailInput.current?.focus();
    if (state.status === "ok") success.current?.focus({ preventScroll: true });
  }, [state]);
  // The band eases to its new height instead of jolting the page below it.
  useLayoutEffect(() => {
    const el = wrap.current;
    if (!done || !el || !formHeight.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.animate([{ height: `${formHeight.current}px` }, { height: `${el.offsetHeight}px` }], { duration: 500, easing: "cubic-bezier(.16, 1, .3, 1)" });
  }, [done]);

  // The success state grows out of the form's footprint: the join button closes into the done tag.
  function measure() {
    const el = wrap.current;
    if (!el) return;
    formHeight.current = el.offsetHeight;
    el.style.setProperty("--join-w", `${el.querySelector<HTMLElement>(".join-button")?.offsetWidth ?? 46}px`);
  }

  return (
    <div ref={wrap} className="waitlist relative">
      {/* Once joined, the form stays underneath, faded and inert, so the result takes over the same pill. */}
      <form action={action} onSubmit={measure} noValidate className={`waitlist-form ${done ? "absolute inset-x-0 top-0 z-1 invisible opacity-0 [transition:opacity_.2s_ease-out,visibility_0s_.2s]" : "relative"}`} aria-busy={pending} inert={done}>
        <div className="email-row flex items-center rounded-full border phone:flex-col phone:items-stretch phone:gap-1 phone:rounded-[26px] border-[#a3b29b] bg-paper p-[5px] transition-[border-color,background] duration-200 focus-within:border-sage-deep focus-within:bg-[#eef0e6] has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-3 has-[input:focus-visible]:outline-sage-deep has-[input[aria-invalid=true]]:border-error xray:border-[#e6ece359] xray:focus-within:border-sage-deep xray:focus-within:bg-paper xray:has-[input[aria-invalid=true]]:border-error">
          <label className="sr-only" htmlFor="email">{copy.form.email}</label>
          {/* Typed email stays 16px on phones so iOS doesn't zoom; phones stack the field over the button. */}
          <input ref={emailInput} id="email" name="email" type="email" autoComplete="email" inputMode="email" spellCheck={false} placeholder={copy.form.emailPlaceholder} value={email} onChange={(event) => setEmail(event.target.value)} required aria-invalid={invalid || undefined} aria-describedby={failed ? "email-error consent" : "consent"}
            className="h-[46px] w-full min-w-0 rounded-[30px] border-0 bg-transparent px-[15px] py-0 text-[16px] text-ink outline-none placeholder:text-[#65715c] placeholder:opacity-100 phone:px-4 phone:text-[16px] phone:placeholder:text-[16px] xray:placeholder:text-muted" />
          {/* Busy, not unavailable: the pill stays solid while its arrow carries the wait. */}
          <button type="submit" disabled={pending} className={`group/join join-button ${primaryPill()} disabled:opacity-100 tablet:gap-3 tablet:px-4 phone:h-12 phone:justify-center phone:gap-3 phone:text-[15px]`}>
            {pending ? copy.form.submitting : copy.form.submit}
            {/* Joining: the arrow leaves and comes back while the request is out. */}
            <Icon name="arrow" className={`size-[22px] transition-transform duration-200 ease-(--ease-out) motion-reduce:transition-none group-hover/join:translate-x-0.5 group-hover/join:-translate-y-0.5 ${pending ? "motion-safe:animate-[send_.9s_var(--ease-out)_infinite]" : ""}`} />
          </button>
        </div>
        {failed && <p id="email-error" role="alert" className="waitlist-error my-2.5 text-[14px] leading-[1.5] text-error">{state.message}</p>}
        {children}
        <PmsSelect />
        {/* The honeypot name deliberately avoids browser autofill vocabularies. */}
        <div className="sr-only" aria-hidden="true"><label htmlFor="hp_ref">Reference</label><input id="hp_ref" name="hp_ref" type="text" tabIndex={-1} autoComplete="off" /></div>
        <label className="mt-3 flex max-w-[420px] items-start gap-2 text-[14px] leading-[1.55] text-label xray:text-muted">
          <input type="checkbox" name="marketing" value="yes" className="mt-1" />
          <span>I’d like occasional emails about Ophi’s launch and progress.</span>
        </label>
        <p id="consent" className="mt-2 max-w-[420px] text-[14px] leading-[1.55] text-label xray:text-muted phone:text-pretty">Your request goes to Ophi using Resend, a US-based provider. Do not include patient or health information. To unsubscribe or request access, correction or deletion, email <a className="underline" href="mailto:hello@ophi.app">hello@ophi.app</a>. <a className="underline" href="/privacy">Privacy policy</a>.</p>
      </form>
      {done && (
        <div ref={success} tabIndex={-1} role="status" className="waitlist-success focus:outline-none">
          {/* Joined: the button closes into the done tag, the check draws, the field seals into a plain paper pill. */}
          <p className="success-line flex h-[58px] items-center justify-between gap-3 rounded-full border border-transparent bg-paper py-[5px] pr-[5px] pl-5 motion-safe:animate-[seal_.6s_ease-out_both]">
            <strong className="text-[16px] font-medium motion-safe:animate-[write-in_.6s_.18s_var(--ease-out)_both]">{copy.form.success}</strong>
            {/* The done tag, as on "Copied": ink with a paper check. Underneath, the join button closes to a circle before the ink fills it. */}
            <span className="relative isolate grid size-[46px] flex-none place-items-center text-paper before:absolute before:inset-0 before:left-auto before:-z-1 before:w-(--join-w,46px) before:rounded-full before:bg-orange before:[clip-path:inset(1px_1px_1px_calc(100%-45px)_round_100px)] after:absolute after:inset-0 after:-z-1 after:rounded-full after:bg-ink motion-safe:before:animate-[join-close_.5s_.12s_var(--ease-out)_both] motion-safe:after:animate-[ink-fill_.35s_.4s_var(--ease-out)_both]">
              <Icon name="check" className="size-5 motion-safe:[&_path]:[stroke-dasharray:16] motion-safe:[&_path]:animate-[check-draw_.4s_.55s_var(--ease-out)_both]" />
            </span>
          </p>
          <p className="mt-3 text-[15px] leading-[1.6] text-label xray:text-muted motion-safe:animate-[arrive_.5s_.34s_var(--ease-out)_both]">{copy.form.successDetail} <span className="text-ink wrap-anywhere">{email.trim()}</span>.</p>
          {/* The moment of highest intent: clinic staff who just joined can tell us how their paperwork goes. */}
          <a className={pill({ surface: "band", className: "survey-link mt-4 motion-safe:animate-[arrive_.5s_.44s_var(--ease-out)_both]" })} href={copy.survey.href} target="_blank" rel="noopener">{copy.survey.label}<span className={pillTag({ surface: "band" })}><Icon name="arrow" className={pillIcon} /></span></a>
        </div>
      )}
    </div>
  );
}
