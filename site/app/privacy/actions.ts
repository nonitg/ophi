"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE, tokenFor } from "@/lib/privacy-gate";
import { clientIp, rateLimited } from "@/lib/rate-limit";

export async function unlock(form: FormData): Promise<void> {
  if (rateLimited(`privacy:${await clientIp()}`)) redirect("/privacy?error=slow");
  const token = tokenFor(String(form.get("code") ?? ""));
  if (!token) redirect("/privacy?error=wrong");
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 60 * 60 * 12,
  });
  redirect("/privacy");
}
