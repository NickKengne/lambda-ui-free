"use client";

import { useState, type ComponentType, type ReactNode } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/lambda/button";
import { CheckoutSummary } from "@/components/lambda/checkout-summary";
import { MeshHero } from "@/components/lambda/mesh-hero";
import { PermissionRequest } from "@/components/lambda/permission-request";
import { toast } from "@/components/lambda/toast";
import { wait } from "./demo-kit";

function Ask() {
  const [answer, setAnswer] = useState<ReactNode>(null);
  return <div className="grid min-h-[360px] w-full max-w-xl content-center gap-3">{answer ? <div className="grid justify-items-center gap-3 text-[13px] text-muted-foreground">{answer}<Button size="sm" variant="secondary" onClick={() => setAnswer(null)}>Ask again</Button></div> : <PermissionRequest title="Run a command" reason="To apply the new index before the tests." risk="This changes the shared staging database." onAnswer={(id, note) => setAnswer(<p>{id === "yes" ? "Allowed once." : id === "always" ? "Allowed from now on." : note ? `Refused: ${note}` : "Refused."}</p>)}>psql $STAGING_URL -f 0042_orders_index.sql</PermissionRequest>}</div>;
}

const DEMOS: Record<string, ComponentType> = {
  "permission-request": Ask,
  "mesh-hero": () => <MeshHero className="max-w-5xl rounded-2xl border border-border" title="Payments that feel" words={["instant", "local", "calm", "yours"]} text="Take a card in 40 countries, see the money the next day, and never write a tax form again." actions={<><Button size="lg" onClick={() => toast({ title: "Opens your sign up" })}>Open an account <HugeiconsIcon icon={ArrowRight02Icon} aria-hidden /></Button><Button size="lg" variant="ghost" onClick={() => toast({ title: "Opens your contact page" })}>Talk to us</Button></>} note="No monthly fee. 1.4% on each payment."><div className="mx-auto w-full max-w-sm rounded-xl shadow-2xl"><CheckoutSummary lines={[{ id: "lamp", name: "Dune lamp", detail: "Clay, medium", price: 128, quantity: 1 }]} onPay={() => wait(1200)} /></div></MeshHero>,
};

export default function StudioDemo({ slug }: { slug: string }) {
  const Preview = DEMOS[slug];
  return Preview ? <Preview /> : null;
}
