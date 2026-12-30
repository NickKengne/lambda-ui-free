import * as React from "react";
import { cn } from "@/lib/utils";

/** Set the size with classes. Hidden from screen readers: announce loading on the parent. */
export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div aria-hidden className={cn("animate-pulse rounded-md bg-foreground/[.08] motion-reduce:animate-none", className)} {...props} />;
}
