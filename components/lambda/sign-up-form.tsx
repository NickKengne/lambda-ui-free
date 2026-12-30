"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Tick02Icon, ViewIcon, ViewOffIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/lambda/button";
import { Input } from "@/components/lambda/input";
import { cn } from "@/lib/utils";

export interface SignUpFormProps {
  logo?: React.ReactNode;
  title: string;
  providers?: { name: string; icon?: React.ReactNode; onSelect: () => void }[];
  /** Throw an Error to show its message. */
  onSubmit: (values: { name: string; email: string; password: string }) => Promise<void>;
  /** Links to your terms. */
  terms?: React.ReactNode;
  className?: string;
}

const RULES: [string, (p: string) => boolean][] = [["8 characters or more", (p) => p.length >= 8], ["A number or a symbol", (p) => /[^a-z\s]/i.test(p)]];

export function SignUpForm({ logo, title, providers = [], onSubmit, terms, className }: SignUpFormProps) {
  const id = React.useId();
  const [v, setV] = React.useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = React.useState<{ name?: string; email?: string; password?: string; form?: string }>({});
  const [show, setShow] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const form = React.useRef<HTMLFormElement>(null);
  const set = (key: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement>) => { setV({ ...v, [key]: e.target.value }); setErrors({ ...errors, [key]: undefined, form: undefined }); };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (!v.name.trim()) next.name = "Tell us your name.";
    if (!/^\S+@\S+\.\S+$/.test(v.email)) next.email = "Enter a valid email address.";
    if (!RULES.every(([, ok]) => ok(v.password))) next.password = "This password is too short or too simple.";
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) return form.current?.querySelector<HTMLInputElement>(`[name=${first}]`)?.focus();
    setBusy(true);
    try {
      await onSubmit(v);
    } catch (reason) {
      setErrors({ form: reason instanceof Error ? reason.message : "Something went wrong. Try again." });
    }
    setBusy(false);
  }

  return (
    <div className={cn("w-full max-w-[320px] text-[13px] text-foreground", className)}>
      {logo && <div className="mb-5 flex justify-center">{logo}</div>}
      <h2 className="mb-6 text-center text-lg font-medium tracking-tight">{title}</h2>
      {providers.length > 0 && <><div className="grid grid-cols-2 gap-2">{providers.map((p) => <Button key={p.name} variant="secondary" size="lg" onClick={p.onSelect} aria-label={`Continue with ${p.name}`}>{p.icon} {p.name}</Button>)}</div><div className="my-5 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border" />or<span className="h-px flex-1 bg-border" /></div></>}
      <form ref={form} noValidate onSubmit={submit} className="grid gap-4">
        <Input name="name" label="Name" autoComplete="name" value={v.name} error={errors.name} onChange={set("name")} />
        <Input name="email" type="email" label="Email" autoComplete="email" value={v.email} error={errors.email} onChange={set("email")} />
        <div>
          <Input name="password" type={show ? "text" : "password"} label="Password" autoComplete="new-password" aria-describedby={`${id}-rules`} value={v.password} error={errors.password} onChange={set("password")} trailing={<button type="button" aria-label={show ? "Hide the password" : "Show the password"} onClick={() => setShow(!show)} className="grid size-6 place-items-center rounded text-muted-foreground hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40"><HugeiconsIcon icon={show ? ViewOffIcon : ViewIcon} aria-hidden className="size-3.5" /></button>} />
          <ul id={`${id}-rules`} className="mt-2 grid gap-1">{RULES.map(([label, ok]) => <li key={label} className={cn("flex items-center gap-1.5 text-xs transition-colors", ok(v.password) ? "text-foreground" : "text-muted-foreground")}><HugeiconsIcon icon={Tick02Icon} aria-hidden className={cn("size-3", !ok(v.password) && "opacity-30")} />{label}<span className="sr-only">{ok(v.password) ? ", done" : ", missing"}</span></li>)}</ul>
        </div>
        {errors.form && <p role="alert" className="text-red-600 dark:text-red-400">{errors.form}</p>}
        <Button type="submit" size="lg" loading={busy}>Create account</Button>
      </form>
      {terms && <p className="mt-4 text-center leading-relaxed text-xs text-muted-foreground [&_a]:underline [&_a]:underline-offset-2">{terms}</p>}
    </div>
  );
}
