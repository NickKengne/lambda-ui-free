"use client";

import * as React from "react";
import { fieldClass } from "@/components/lambda/input";
import { cn } from "@/lib/utils";

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
}

/** Grows with its content. Shows a counter when maxLength is set. */
export function Textarea({ label, id, maxLength, onChange, className, rows = 3, ...props }: TextareaProps) {
  const auto = React.useId();
  const fieldId = id ?? auto;
  const ref = React.useRef<HTMLTextAreaElement>(null);
  const [count, setCount] = React.useState(String(props.value ?? props.defaultValue ?? "").length);

  const resize = React.useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + 2}px`;
  }, []);

  React.useEffect(resize, [resize, props.value]);

  return (
    <div className="grid w-full gap-1.5">
      {label && (
        <label htmlFor={fieldId} className="text-[13px] font-medium text-foreground">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={fieldId}
        rows={rows}
        maxLength={maxLength}
        onChange={(e) => {
          setCount(e.target.value.length);
          resize();
          onChange?.(e);
        }}
        className={cn(fieldClass, "resize-none overflow-hidden py-2 leading-relaxed", className)}
        {...props}
      />
      {maxLength && (
        <p className={cn("text-right text-xs tabular-nums text-muted-foreground", count >= maxLength && "text-red-600 dark:text-red-400")}>
          {count}/{maxLength}
        </p>
      )}
    </div>
  );
}
