"use client";

import { useEffect } from "react";
import { toast } from "@/components/lambda/toast";
import { undoToast } from "@/components/lambda/undo-toast";

type Toasts = NonNullable<Window["__lambdaToastHost"]>;
declare global { interface Window { __lambdaToasts?: Toasts } }

/**
 * Previews run in iframes on doc pages. The page offers its own toasts to them (`host`), and a framed
 * preview sends its toasts up (`frame`), so they show at the corner of the screen, not inside the preview.
 */
export function ToastBridge({ role }: { role: "host" | "frame" }) {
  useEffect(() => {
    if (role === "host") {
      window.__lambdaToasts = { toast, undoToast };
      return () => { delete window.__lambdaToasts; };
    }
    // Looked up at each toast: the iframe can be ready before the page around it
    const up = () => { try { return window.parent !== window ? window.parent.__lambdaToasts : undefined; } catch { return undefined; } };
    const here = <K extends keyof Toasts>(name: K, options: Parameters<Toasts[K]>[0]) => {
      const host = window.__lambdaToastHost;
      delete window.__lambdaToastHost;
      try { return name === "toast" ? toast(options as Parameters<typeof toast>[0]) : undoToast(options as Parameters<typeof undoToast>[0]); } finally { window.__lambdaToastHost = host; }
    };
    window.__lambdaToastHost = {
      toast: (options) => (up() ? up()!.toast(options) : here("toast", options)),
      undoToast: (options) => (up() ? up()!.undoToast(options) : here("undoToast", options)),
    };
    return () => { delete window.__lambdaToastHost; };
  }, [role]);
  return null;
}
