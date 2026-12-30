"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface FormFieldProps {
  label: string;
  hint?: string;
  error?: string;
  /** Writes "Optional" next to the label. */
  optional?: boolean;
  /** One control that accepts id and aria attributes. */
  children: React.ReactElement<{ id?: string; "aria-invalid"?: boolean; "aria-describedby"?: string }>;
  className?: string;
}

/** Ties a label, a hint and an error to any control. */
export function FormField({ label, hint, error, optional, children, className }: FormFieldProps) {
  const auto = React.useId();
  const id: string = children.props.id ?? auto;
  const message = error ?? hint;
  return (
    <div className={cn("grid w-full gap-1.5", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-[13px] font-medium text-foreground">{label}</label>
        {optional && <span className="text-xs text-muted-foreground">Optional</span>}
      </div>
      {React.cloneElement(children, { id, "aria-invalid": error ? true : undefined, "aria-describedby": message ? `${id}-message` : undefined })}
      <p id={`${id}-message`} aria-live="polite" className={cn("text-xs empty:hidden", error ? "text-red-600 dark:text-red-400" : "text-muted-foreground")}>{message}</p>
    </div>
  );
}
