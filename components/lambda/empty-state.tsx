import * as React from "react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  icon?: React.ReactNode;
  title: string;
  description: string;
  /** One or two buttons. */
  actions?: React.ReactNode;
}

export function EmptyState({ icon, title, description, actions, className, ...props }: EmptyStateProps) {
  return (
    <div className={cn("flex max-w-xs flex-col items-center text-center", className)} {...props}>
      {icon && <span aria-hidden className="mb-3 text-muted-foreground [&_svg]:size-6 [&_svg]:stroke-[1.5]">{icon}</span>}
      <p className="text-[13px] font-medium text-foreground">{title}</p>
      <p className="mt-1 text-[13px] leading-5 text-muted-foreground">{description}</p>
      {actions && <div className="mt-4 flex gap-2">{actions}</div>}
    </div>
  );
}
