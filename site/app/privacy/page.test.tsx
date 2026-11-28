import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { PrivacyNotice } from "@/components/privacy-notice";
import { PrivacyPolicy } from "@/components/privacy-policy";
import { isUnlocked, tokenFor } from "@/lib/privacy-gate";
import { PrivacyBadges } from "@/components/privacy-badges";
import { copy } from "@/lib/copy";

const Privacy = () => <><PrivacyNotice /><PrivacyPolicy /></>;

describe("privacy information", () => {
  it("links the privacy badges to the status section", () => {
    const badges = renderToStaticMarkup(<PrivacyBadges />);
    expect(badges).toContain("Built for PHIPA");
    expect(badges).not.toContain("GDPR");
    expect(badges).toContain("Built for PIPEDA");
    expect(badges.match(/href="\/privacy#compliance-status"/g)).toHaveLength(2);
    expect(renderToStaticMarkup(<Privacy />)).toContain('id="compliance-status"');
  });

  it("qualifies compliance and describes website and call handling", () => {
    const page = renderToStaticMarkup(<Privacy />);
    expect(page).toContain("not a certification or independent audit");
    expect(page).toContain("website analytics is currently disabled");
    expect(page).toContain("Marketing updates are a separate, optional choice");
    expect(page).toContain("processed outside Canada");
    expect(page).not.toContain("GDPR");
    expect(page).toContain("Patient Information is not stored outside Canada");
    expect(page).toContain("30 days");
    expect(page).toContain("Privacy obligations can apply even to temporary processing");
    expect(page).toContain("not an opt-out from processing");
    expect(page).toContain("not robust proof of identity or authority");
    const open = renderToStaticMarkup(<PrivacyNotice />);
    expect(open).toContain("Notice to callers");
    expect(open).toContain("Information and Privacy Commissioner of Ontario");
    expect(open).not.toContain("Detail for clinics");
    expect(page).not.toMatch(/ABELDent|Oryx/);
    expect(page).toContain("accessible to foreign authorities");
    expect(page).toContain("without undue delay");
  });

  it("qualifies the home FAQ on patient data location", () => {
    const answer = copy.faq.find(({ q }) => q === "Where is patient data handled?")?.a;
    expect(answer).toContain("Patient records are stored in Canada");
    expect(answer).toContain("processed outside Canada");
    expect(answer).toContain("is not stored there");
  });
});

describe("privacy access code", () => {
  it("opens only for the configured code", () => {
    vi.stubEnv("PRIVACY_PIN", "correct-horse-42");
    expect(isUnlocked(tokenFor("correct-horse-42")!)).toBe(true);
    expect(tokenFor("wrong-code-1234")).toBeNull();
    expect(isUnlocked(undefined)).toBe(false);
    vi.stubEnv("PRIVACY_PIN", "");
    expect(tokenFor("")).toBeNull();
    vi.unstubAllEnvs();
  });
});
