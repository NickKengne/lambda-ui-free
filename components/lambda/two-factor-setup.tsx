"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Download01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/lambda/button";
import { Checkbox } from "@/components/lambda/checkbox";
import { CopyButton } from "@/components/lambda/copy-button";
import { OtpInput } from "@/components/lambda/otp-input";
import { cn } from "@/lib/utils";

export interface TwoFactorSetupProps {
  /** The QR code of the otpauth link. */
  qr: React.ReactNode;
  /** For people who cannot scan. */
  secret: string;
  /** Throw an Error to refuse the code. */
  onVerify: (code: string) => Promise<void>;
  recoveryCodes: string[];
  onFinish: () => void;
  className?: string;
}

export function TwoFactorSetup({ qr, secret, onVerify, recoveryCodes, onFinish, className }: TwoFactorSetupProps) {
  const [step, setStep] = React.useState<"scan" | "save">("scan");
  const [saved, setSaved] = React.useState(false);
  const heading = React.useRef<HTMLHeadingElement>(null);
  React.useEffect(() => {
    if (step === "save") heading.current?.focus();
  }, [step]);

  function download() {
    const url = URL.createObjectURL(new Blob([recoveryCodes.join("\n")], { type: "text/plain" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "recovery-codes.txt";
    link.click();
    URL.revokeObjectURL(url);
    setSaved(true);
  }

  return (
    <section aria-label="Two-factor setup" className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      {step === "scan" ? (
        <div className="grid gap-5 p-5 sm:grid-cols-[148px_1fr] sm:gap-6">
          <div className="mx-auto size-[148px] rounded-lg border border-border bg-white p-2 text-black [&>*]:size-full">{qr}</div>
          <div className="min-w-0">
            <h3 className="font-medium">Scan this with your authenticator app</h3>
            <p className="mt-1 leading-relaxed text-muted-foreground">Then type the six digits it shows.</p>
            <p className="mt-3 flex items-center gap-1 text-xs text-muted-foreground">No camera? <code className="truncate text-foreground">{secret}</code><CopyButton value={secret.replace(/\s/g, "")} className="size-6 rounded" /></p>
            <OtpInput className="mt-4" label="Six digits" onComplete={async (code) => { await onVerify(code); setTimeout(() => setStep("save"), 600); }} />
          </div>
        </div>
      ) : (
        <>
          <div className="p-5">
            <h3 ref={heading} tabIndex={-1} className="font-medium outline-none">Keep these recovery codes</h3>
            <p className="mt-1 leading-relaxed text-muted-foreground">They open your account if you lose your phone. Each one works once.</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1.5 rounded-lg border border-border bg-muted/40 p-4 text-xs tabular-nums">{recoveryCodes.map((c) => <li key={c}>{c}</li>)}</ul>
            <div className="mt-3 flex gap-1.5"><Button variant="secondary" size="sm" onClick={download}><HugeiconsIcon icon={Download01Icon} aria-hidden /> Download</Button><CopyButton label="Copy all" value={recoveryCodes.join("\n")} className="h-7 text-xs" /></div>
          </div>
          <footer className="flex items-center justify-between gap-3 border-t border-border p-3 pl-5"><Checkbox label="I saved them somewhere safe" checked={saved} onCheckedChange={(v) => setSaved(v === true)} /><Button disabled={!saved} onClick={onFinish}>Finish</Button></footer>
        </>
      )}
    </section>
  );
}
