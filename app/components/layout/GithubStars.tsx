"use client";

import { useEffect, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { GithubIcon } from "@hugeicons/core-free-icons";

// The repo people star.
const REPO = process.env.NEXT_PUBLIC_GITHUB_REPO || "NickKengne/lambda-ui-free";

const short = (n: number) => (n < 1000 ? String(n) : `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`);

/** GitHub link with the repo's star count, read from the public API. The count stays hidden until GitHub answers. */
export function GithubStars({ className = "" }: { className?: string }) {
  const [stars, setStars] = useState<number | null>(null);
  useEffect(() => {
    const ctrl = new AbortController();
    fetch(`https://api.github.com/repos/${REPO}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => typeof d?.stargazers_count === "number" && setStars(d.stargazers_count))
      .catch(() => {});
    return () => ctrl.abort();
  }, []);
  const count = stars === null ? null : short(stars);
  return (
    <a
      href={`https://github.com/${REPO}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={count ? `Star Lambda UI on GitHub, ${count} stars` : "Lambda UI on GitHub"}
      className={`h-8 items-center gap-1.5 rounded-full border border-dotted border-neutral-400 px-3 text-sm font-medium tabular-nums text-ink transition-colors hover:border-ink ${className}`}
    >
      <HugeiconsIcon icon={GithubIcon} size={15} aria-hidden />
      {count ?? "Star"}
    </a>
  );
}
