"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export const fieldClass =
  "w-full rounded-lg border border-border bg-background px-2.5 text-base text-foreground outline-none transition-colors duration-150 placeholder:text-muted-foreground/70 hover:border-foreground/20 focus:border-foreground/40 md:text-[13px] disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-red-500/70";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  /** Element shown inside the field, on the left. */
  icon?: React.ReactNode;
  /** Element shown inside the field, on the right. */
  trailing?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, hint, error, icon, trailing, id, className, ...props }, ref) => {
    const auto = React.useId();
    const fieldId = id ?? auto;
    const message = error ?? hint;

    return (
      <div className="grid w-full gap-1.5">
        {label && (
          <label htmlFor={fieldId} className="text-[13px] font-medium text-foreground">
            {label}
          </label>
        )}
        <div className="relative">
          {icon && (
            <span aria-hidden className="pointer-events-none absolute inset-y-0 left-2.5 flex items-center text-muted-foreground [&_svg]:size-3.5">
              {icon}
            </span>
          )}
          <input
            ref={ref}
            id={fieldId}
            aria-invalid={error ? true : undefined}
            aria-describedby={message ? `${fieldId}-message` : undefined}
            className={cn(fieldClass, "h-8", icon && "pl-8", !!trailing && "pr-9", className)}
            {...props}
          />
          {trailing && <span className="absolute inset-y-0 right-1 flex items-center">{trailing}</span>}
        </div>
        {message && (
          <p id={`${fieldId}-message`} className={cn("text-xs", error ? "text-red-600 dark:text-red-400" : "text-muted-foreground")}>
            {message}
          </p>
        )}
      </div>
    );
  }
);
Input.displayName = "Input";
