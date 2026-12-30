"use client";

import * as React from "react";
import { Button } from "@/components/lambda/button";
import { fieldClass } from "@/components/lambda/input";
import { RadioCards } from "@/components/lambda/radio-cards";
import { cn } from "@/lib/utils";

export interface CancelReason { id: string; label: string; /** Something that may really help. Leave it out when nothing does. */ offer?: { title: string; text: string; action: string } }

export interface CancelFlowProps { plan: string; /** Last day of access. */ until: string; reasons: CancelReason[]; onAccept: (reason: string) => void; onCancel: (reason: string, comment: string) => Promise<void>; onKeep: () => void; className?: string }

export function CancelFlow({ plan, until, reasons, onAccept, onCancel, onKeep, className }: CancelFlowProps) {
  const [step, setStep] = React.useState<"why" | "offer" | "confirm" | "done" | "stayed">("why");
  const [why, setWhy] = React.useState("");
  const [comment, setComment] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const heading = React.useRef<HTMLHeadingElement>(null);
  const moved = React.useRef(false);
  const reason = reasons.find((r) => r.id === why);
  React.useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [step]);
  const go = (next: typeof step) => { moved.current = true; setStep(next); };
  const title = (text: string) => <h3 ref={heading} tabIndex={-1} className="text-sm font-medium outline-none">{text}</h3>;

  return (
    <section aria-label={`Cancel ${plan}`} className={cn("w-full overflow-hidden rounded-xl border border-border bg-background text-[13px] text-foreground", className)}>
      <div className="min-h-[248px] p-5">
        {step === "why" && <>{title("What made you decide to leave?")}<RadioCards className="mt-4 gap-1.5" aria-label="Reason" options={reasons.map((r) => ({ value: r.id, label: r.label }))} value={why} onValueChange={setWhy} /></>}
        {step === "offer" && reason?.offer && <>{title(reason.offer.title)}<p className="mt-1.5 leading-relaxed text-muted-foreground">{reason.offer.text}</p></>}
        {step === "confirm" && <>{title(`Cancel ${plan}?`)}<p className="mt-1.5 leading-relaxed text-muted-foreground">You keep everything until {until}. After that, your projects become read only. Nothing is deleted.</p><label className="mt-4 grid gap-1.5"><span>Anything we should know? <span className="text-muted-foreground">Optional</span></span><textarea rows={3} value={comment} onChange={(e) => setComment(e.target.value)} className={cn(fieldClass, "resize-none py-2")} /></label>{failed && <p role="alert" className="mt-2 text-red-600 dark:text-red-400">Nothing was cancelled. Try again.</p>}</>}
        {step === "done" && <>{title("Your plan is cancelled")}<p className="mt-1.5 leading-relaxed text-muted-foreground">You will not be charged again. You have access until {until}.</p></>}
        {step === "stayed" && <>{title("Glad you are staying")}<p className="mt-1.5 text-muted-foreground">It is already applied. Nothing else to do.</p></>}
      </div>
      {step !== "done" && step !== "stayed" && (
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border p-3">
          <Button variant="ghost" onClick={onKeep}>Keep my plan</Button>
          {step === "why" && <Button disabled={!why} onClick={() => go(reason?.offer ? "offer" : "confirm")}>Continue</Button>}
          {step === "offer" && <span className="flex gap-2"><Button variant="secondary" onClick={() => go("confirm")}>No, cancel</Button><Button onClick={() => { onAccept(why); go("stayed"); }}>{reason?.offer?.action}</Button></span>}
          {step === "confirm" && <Button variant="danger" loading={busy} onClick={async () => { setBusy(true); setFailed(false); try { await onCancel(why, comment); go("done"); } catch { setFailed(true); } setBusy(false); }}>Cancel the plan</Button>}
        </footer>
      )}
    </section>
  );
}
