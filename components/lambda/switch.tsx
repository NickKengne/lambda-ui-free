"use client";

import * as React from "react";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import { cn } from "@/lib/utils";

export const Switch = React.forwardRef<
  React.ElementRef<typeof SwitchPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>
>(({ className, ...props }, ref) => (
  <SwitchPrimitive.Root
    ref={ref}
    className={cn(
      "inline-flex h-[18px] w-[30px] shrink-0 items-center rounded-full bg-foreground/20 p-0.5 outline-none transition-colors duration-150 data-[state=checked]:bg-foreground",
      "focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-50",
      className
    )}
    {...props}
  >
    <SwitchPrimitive.Thumb className="block size-3.5 rounded-full bg-background transition-transform duration-150 ease-out data-[state=checked]:translate-x-3 motion-reduce:transition-none" />
  </SwitchPrimitive.Root>
));
Switch.displayName = "Switch";
