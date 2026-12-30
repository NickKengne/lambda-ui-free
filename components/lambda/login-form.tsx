"use client";

import * as React from "react";
import { Button } from "@/components/lambda/button";
import { Input } from "@/components/lambda/input";
import { cn } from "@/lib/utils";

export interface LoginFormProps {
  logo?: React.ReactNode;
  title: string;
  providers?: { name: string; icon?: React.ReactNode; onSelect: () => void }[];
  /** Send the sign-in link. Throw an Error to show its message. */
  onSubmit: (email: string) => Promise<void>;
  className?: string;
}

export function LoginForm({ logo, title, providers = [], onSubmit, className }: LoginFormProps) {
  const [email, setEmail] = React.useState("");
  const [status, setStatus] = React.useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = React.useState<string>();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Enter a valid email address.");
    setError(undefined);
    setStatus("sending");
    try {
      await onSubmit(email);
      setStatus("sent");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Something went wrong. Try again.");
      setStatus("idle");
    }
  }

  return (
    <div className={cn("w-full max-w-[300px] text-center", className)}>
      {logo && <div className="mb-5 flex justify-center">{logo}</div>}
      <h2 className="text-lg font-medium tracking-tight text-foreground">{status === "sent" ? "Check your inbox" : title}</h2>
      {status === "sent" ? (
        <div role="status" className="mt-2 text-[13px] leading-5 text-muted-foreground">
          We sent a sign-in link to <span className="text-foreground">{email}</span>.
          <Button variant="ghost" className="mt-4 w-full" onClick={() => setStatus("idle")}>Use another email</Button>
        </div>
      ) : (
        <div className="mt-6 grid gap-2">
          {providers.map((provider) => (
            <Button key={provider.name} variant="secondary" size="lg" onClick={provider.onSelect}>
              {provider.icon} Continue with {provider.name}
            </Button>
          ))}
          {providers.length > 0 && <hr className="my-3 border-border" />}
          <form noValidate onSubmit={submit} className="grid gap-2 text-left">
            <Input
              type="email"
              autoComplete="email"
              aria-label="Email"
              placeholder="you@company.com"
              value={email}
              error={error}
              onChange={(e) => setEmail(e.target.value)}
              className="h-10 px-3"
            />
            <Button type="submit" size="lg" loading={status === "sending"}>Continue with email</Button>
          </form>
        </div>
      )}
    </div>
  );
}
