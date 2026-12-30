"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ViewIcon, ViewOffIcon } from "@hugeicons/core-free-icons";
import { Input, type InputProps } from "@/components/lambda/input";
import { cn } from "@/lib/utils";

const LABELS = ["Too short", "Weak", "Fair", "Good", "Strong"];
const COLORS = ["bg-red-500", "bg-red-500", "bg-amber-500", "bg-sky-500", "bg-emerald-500"];

/** Quick visual hint only. Enforce the real policy on the server. */
function score(value: string) {
  if (value.length < 8) return 0;
  return [/[a-z]/.test(value) && /[A-Z]/.test(value), /\d/.test(value), /[^\w\s]/.test(value) || value.length >= 14]
    .filter(Boolean).length + 1;
}

export interface PasswordFieldProps extends Omit<InputProps, "type" | "value" | "defaultValue"> {
  showStrength?: boolean;
}

export function PasswordField({ showStrength = true, onChange, ...props }: PasswordFieldProps) {
  const [visible, setVisible] = React.useState(false);
  const [value, setValue] = React.useState("");
  const level = score(value);

  return (
    <div className="grid w-full gap-2">
      <Input
        type={visible ? "text" : "password"}
        autoComplete="new-password"
        onChange={(e) => {
          setValue(e.target.value);
          onChange?.(e);
        }}
        trailing={
          <button
            type="button"
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
            onClick={() => setVisible((v) => !v)}
            className="grid size-6 place-items-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            {visible ? <HugeiconsIcon icon={ViewOffIcon} aria-hidden className="size-3.5" /> : <HugeiconsIcon icon={ViewIcon} aria-hidden className="size-3.5" />}
          </button>
        }
        {...props}
      />
      {showStrength && (
        <div className="flex items-center gap-3">
          <div aria-hidden className="grid flex-1 grid-cols-4 gap-1">
            {[1, 2, 3, 4].map((n) => (
              <span key={n} className="h-0.5 overflow-hidden rounded-full bg-muted">
                <span
                  className={cn(
                    "block h-full origin-left rounded-full transition-transform duration-300 motion-reduce:transition-none",
                    COLORS[level],
                    value && n <= Math.max(level, 1) ? "scale-x-100" : "scale-x-0"
                  )}
                />
              </span>
            ))}
          </div>
          <span aria-live="polite" className="w-16 text-right text-xs text-muted-foreground">
            {value ? LABELS[level] : ""}
          </span>
        </div>
      )}
    </div>
  );
}
