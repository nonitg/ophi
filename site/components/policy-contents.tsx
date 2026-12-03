"use client";

import { useEffect, useState } from "react";

type Section = { id: string; name: string };

// Contents beside the policy: marks the section being read, so a long policy never loses its place.
export function PolicyContents({ sections }: { sections: Section[] }) {
  const [current, setCurrent] = useState(sections[0]?.id);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      const seen = entries.filter((e) => e.isIntersecting).map((e) => e.target.id);
      if (seen.length) setCurrent(seen[0]);
    }, { rootMargin: "-110px 0px -65% 0px" });
    sections.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [sections]);

  return (
    <ol className="grid gap-0.5">
      {sections.map(({ id, name }, i) => (
        <li key={id}>
          <a
            href={`#${id}`}
            aria-current={current === id ? "location" : undefined}
            className="flex min-h-10 items-center gap-3 rounded-full px-4 text-[15px] text-ink-soft transition-[background,color] hover:bg-ink/5 hover:text-ink aria-[current]:bg-sage aria-[current]:text-ink"
          >
            <span className="w-5 text-muted tabular-nums">{i + 1}</span>{name}
          </a>
        </li>
      ))}
    </ol>
  );
}
