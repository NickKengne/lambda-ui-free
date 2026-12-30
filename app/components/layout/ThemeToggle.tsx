"use client";

import { HugeiconsIcon } from "@hugeicons/react";
import { Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons";
import { useTheme } from "next-themes";

export function ThemeToggle({ className = "grid" }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      aria-label="Toggle light and dark theme"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className={`${className} h-10 w-10 place-items-center rounded-[10px] text-ink transition-colors hover:bg-neutral-100 md:h-9 md:w-9`}
    >
      {/* Both icons render and CSS picks one, so server and client markup match */}
      <HugeiconsIcon icon={Moon02Icon} size={18} strokeWidth={1.75} aria-hidden className="dark:hidden" />
      <HugeiconsIcon icon={Sun03Icon} size={18} strokeWidth={1.75} aria-hidden className="hidden dark:block" />
    </button>
  );
}
