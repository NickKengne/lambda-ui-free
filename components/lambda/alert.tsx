import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert02Icon, CancelCircleIcon, CheckmarkCircle02Icon, InformationCircleIcon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

const tones = {
  info: { Icon: InformationCircleIcon, color: "text-sky-600 dark:text-sky-400" },
  success: { Icon: CheckmarkCircle02Icon, color: "text-emerald-600 dark:text-emerald-400" },
  warning: { Icon: Alert02Icon, color: "text-amber-600 dark:text-amber-400" },
  danger: { Icon: CancelCircleIcon, color: "text-red-600 dark:text-red-400" },
};

export interface AlertProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title: string;
  tone?: keyof typeof tones;
  action?: React.ReactNode;
}

export function Alert({ title, tone = "info", action, className, children, ...props }: AlertProps) {
  const { Icon, color } = tones[tone];
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cn("flex w-full items-start gap-2.5 rounded-[10px] border border-border bg-background px-3 py-2.5 text-[13px]", className)}
      {...props}
    >
      <HugeiconsIcon icon={Icon} aria-hidden className={cn("mt-0.5 size-[15px] shrink-0", color)} />
      <div className="min-w-0 flex-1">
        <p className="font-medium leading-5 text-foreground">{title}</p>
        {children && <div className="leading-5 text-muted-foreground">{children}</div>}
      </div>
      {action}
    </div>
  );
}
