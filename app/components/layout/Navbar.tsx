"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoComponent } from "./LogoComponent";
import { GithubStars } from "./GithubStars";
import { ThemeToggle } from "./ThemeToggle";
import { menuItems, type MenuItem } from "./menuItems";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";

interface NavbarProps {
  items?: MenuItem[];
  /** Edge to edge, for layouts with a sidebar. */
  fluid?: boolean;
  /** At the end of the bar, for example a search button. */
  action?: ReactNode;
}

export function Navbar({ items = menuItems, fluid, action }: NavbarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  // Sticky things below the header (the library sidebar) read its height, which changes when the promo bar closes
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    const set = () => document.documentElement.style.setProperty("--nav-h", `${el.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <header ref={bar} className="sticky top-0 z-50 border-b border-neutral-100 bg-page/95 backdrop-blur-lg">
      <div
        className={`mx-auto grid min-h-[68px] w-[calc(100%-32px)] grid-cols-[1fr_auto_1fr] items-center gap-3 md:min-h-[76px] md:gap-6 ${
          fluid ? "" : "max-w-[1408px] md:w-[calc(100%-64px)]"
        }`}
      >
        <div className="flex items-center lg:hidden">
          <button
            type="button"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((v) => !v)}
            className="-ml-2 grid h-10 w-10 place-items-center rounded-[10px] text-ink transition-colors hover:bg-neutral-100"
          >
            <span className="relative block h-3 w-[18px]" aria-hidden>
              <i
                className={`absolute left-0 top-[2px] h-[1.5px] w-full rounded-sm bg-current transition-transform duration-300 ${
                  open ? "translate-y-[3.25px] rotate-45" : ""
                }`}
              />
              <i
                className={`absolute left-0 top-[8.5px] h-[1.5px] w-full rounded-sm bg-current transition-transform duration-300 ${
                  open ? "-translate-y-[3.25px] -rotate-45" : ""
                }`}
              />
            </span>
          </button>
          <ThemeToggle />
        </div>

        <Link href="/" aria-label="Lambda UI home" className="lg:justify-self-start">
          <LogoComponent />
        </Link>

        <nav
          aria-label="Main navigation"
          className="relative hidden items-center gap-[3px] rounded-control border border-neutral-100 bg-neutral-50 p-1 lg:flex"
        >
          <SlidingHighlight className="rounded-[9px] bg-raised ring-1 ring-inset ring-neutral-100" />
          {items.map(({ href, label }) => {
            const active = pathname === href || (fluid && pathname.startsWith(`${href}/`));
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`relative whitespace-nowrap rounded-[9px] px-[13px] py-2 text-sm transition-colors duration-200 ${
                  active
                    ? "text-ink"
                    : "text-neutral-600 hover:bg-raised hover:text-ink"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 justify-self-end">
          {action}
          <GithubStars className="hidden sm:inline-flex" />
          <ThemeToggle className="hidden lg:grid" />
        </div>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="absolute inset-x-0 top-full border-b border-neutral-100 bg-page px-4 pb-5 pt-2 lg:hidden"
        >
          {items.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              aria-current={pathname === href ? "page" : undefined}
              className="block rounded-[10px] px-3 py-3 text-lg text-ink hover:bg-neutral-50"
            >
              {label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
