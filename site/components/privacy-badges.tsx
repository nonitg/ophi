import Link from "next/link";

export function PrivacyBadges() {
  return (
    <div className="flex flex-wrap gap-2" aria-label="Privacy laws we build for">
      {["PIPEDA", "PHIPA"].map((name) => (
        <Link key={name} href="/privacy#compliance-status" className="inline-flex min-h-11 items-center rounded-full border border-ink/20 px-4 text-[13px] text-ink transition-colors hover:bg-ink/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink">
          Built for {name}
        </Link>
      ))}
    </div>
  );
}
