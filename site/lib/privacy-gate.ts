import { createHmac, timingSafeEqual } from "node:crypto";

// The code lives only in the PRIVACY_PIN server variable: never in the repo or anything sent to a browser.
// Unset or short means the page stays locked.
export const COOKIE = "privacy_access";
const MIN_LENGTH = 8;

const sign = (code: string) => createHmac("sha256", code).update("privacy-page").digest("hex");

function same(a: string, b: string): boolean {
  return a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

export function isUnlocked(token: string | undefined): boolean {
  const code = process.env.PRIVACY_PIN ?? "";
  return code.length >= MIN_LENGTH && !!token && same(token, sign(code));
}

/** The cookie value for a correct code, otherwise null. */
export function tokenFor(attempt: string): string | null {
  const token = sign(attempt);
  return isUnlocked(token) ? token : null;
}
