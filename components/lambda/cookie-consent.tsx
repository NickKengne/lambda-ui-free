"use client";

import * as React from "react";
import { Button } from "@/components/lambda/button";
import { Switch } from "@/components/lambda/switch";
import { cn } from "@/lib/utils";

export interface CookieConsentProps {
  categories: { id: string; label: string; description: string; /** Always on, for example sign in. */ required?: boolean }[];
  /** Receives the accepted ids. Load your scripts only after this. */
  onSave: (accepted: string[]) => void;
  policyHref?: string;
  className?: string;
}

/** Refusing takes one click, exactly like accepting. */
export function CookieConsent({ categories, onSave, policyHref, className }: CookieConsentProps) {
  const id = React.useId();
  const required = categories.filter((c) => c.required).map((c) => c.id);
  const [choosing, setChoosing] = React.useState(false);
  const [accepted, setAccepted] = React.useState(required);
  const [saved, setSaved] = React.useState(false);

  const save = (ids: string[]) => {
    setSaved(true);
    onSave(ids);
  };
  if (saved) return null;

  return (
    <section aria-labelledby={`${id}-title`} className={cn("w-full max-w-sm rounded-xl border border-border bg-popover p-4 text-[13px] text-popover-foreground shadow-lg", className)}>
      <h2 id={`${id}-title`} className="font-medium">Cookies on this site</h2>
      <p className="mt-1 leading-relaxed text-muted-foreground">
        Some keep the site working. Others help us improve it, only if you agree.
        {policyHref && <> <a href={policyHref} className="rounded underline underline-offset-2 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40">Read the policy</a></>}
      </p>
      {choosing && (
        <ul className="mt-3 divide-y divide-border border-y border-border">
          {categories.map((category) => (
            <li key={category.id} className="flex items-start justify-between gap-4 py-2.5">
              <div>
                <p>{category.label}</p>
                <p className="text-xs text-muted-foreground">{category.description}</p>
              </div>
              {category.required ? (
                <span className="text-xs text-muted-foreground">Always on</span>
              ) : (
                <Switch aria-label={category.label} checked={accepted.includes(category.id)} onCheckedChange={(on) => setAccepted((all) => (on ? [...all, category.id] : all.filter((c) => c !== category.id)))} />
              )}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-3.5 flex flex-wrap gap-1.5">
        {choosing ? (
          <Button size="sm" onClick={() => save(accepted)}>Save choices</Button>
        ) : (
          <>
            <Button size="sm" variant="secondary" onClick={() => save(required)}>Refuse</Button>
            <Button size="sm" variant="secondary" onClick={() => save(categories.map((c) => c.id))}>Accept all</Button>
            <Button size="sm" variant="ghost" onClick={() => setChoosing(true)}>Choose</Button>
          </>
        )}
      </div>
    </section>
  );
}
