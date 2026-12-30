"use client";

import * as React from "react";
import { Drawer } from "vaul";
import { cn } from "@/lib/utils";

/** Accepts snapPoints, for example [0.4, 1], to stop halfway. */
export function BottomSheet(props: React.ComponentProps<typeof Drawer.Root>) {
  return <Drawer.Root {...props} />;
}
export const BottomSheetTrigger = Drawer.Trigger;
export const BottomSheetClose = Drawer.Close;

export interface BottomSheetContentProps extends Omit<React.ComponentPropsWithoutRef<typeof Drawer.Content>, "title"> {
  title: string;
  description?: string;
  footer?: React.ReactNode;
}

/** Follows the finger. A flick down closes it. */
export function BottomSheetContent({ title, description, footer, children, className, ...props }: BottomSheetContentProps) {
  return (
    <Drawer.Portal>
      <Drawer.Overlay className="fixed inset-0 z-50 bg-black/40" />
      <Drawer.Content
        {...(!description && { "aria-describedby": undefined })}
        className={cn("fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[90dvh] max-w-lg flex-col rounded-t-2xl border border-b-0 border-border bg-background text-foreground outline-none", className)}
        {...props}
      >
        <Drawer.Handle className="!mt-2.5 !h-1 !w-9 !bg-foreground/20 !opacity-100" />
        <div className="px-4 pb-3 pt-3">
          <Drawer.Title className="text-[15px] font-medium">{title}</Drawer.Title>
          {description && <Drawer.Description className="mt-0.5 text-[13px] text-muted-foreground">{description}</Drawer.Description>}
        </div>
        <div className="flex-1 overflow-y-auto px-4 pb-4 text-[13px]">{children}</div>
        {footer && <div className="flex gap-2 border-t border-border p-4 pb-[max(1rem,env(safe-area-inset-bottom))] [&>*]:flex-1">{footer}</div>}
      </Drawer.Content>
    </Drawer.Portal>
  );
}
