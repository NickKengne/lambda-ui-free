import { useState, type ReactNode } from "react";
import { undoToast } from "@/components/lambda/undo-toast";

export const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Keeps the value of a controlled component in a preview. */
export function State<T>({ of, children }: { of: T; children: (value: T, set: (next: T | ((now: T) => T)) => void) => ReactNode }) {
  const [value, set] = useState(of);
  return <>{children(value, set)}</>;
}

/** Takes items out of a list at once, and leaves a few seconds to put them back in their place. */
export function removeWithUndo<T extends { id: string }>(set: (next: (now: T[]) => T[]) => void, before: T[], ids: string[], title: string) {
  set((now) => now.filter((x) => !ids.includes(x.id)));
  undoToast({
    title,
    onUndo: () => set((now) => {
      const back = before.filter((x) => ids.includes(x.id) || now.some((n) => n.id === x.id)).map((x) => now.find((n) => n.id === x.id) ?? x);
      return [...back, ...now.filter((n) => !before.some((x) => x.id === n.id))];
    }),
  });
}
