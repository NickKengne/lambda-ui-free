import * as React from "react";
import { cn } from "@/lib/utils";

export interface TimelineProps extends React.HTMLAttributes<HTMLOListElement> {
  events: { id: string; icon: React.ReactNode; content: React.ReactNode; time: string }[];
}

export function Timeline({ events, className, ...props }: TimelineProps) {
  return (
    <ol className={cn("w-full text-[13px]", className)} {...props}>
      {events.map((event, i) => (
        <li key={event.id} className="relative flex gap-2.5 pb-4 last:pb-0">
          {i < events.length - 1 && <span aria-hidden className="absolute bottom-0 left-[9.5px] top-5 w-px bg-border" />}
          <span aria-hidden className="grid size-5 shrink-0 place-items-center text-muted-foreground [&_svg]:size-3.5">{event.icon}</span>
          <div className="min-w-0 flex-1 leading-5 text-muted-foreground [&_strong]:font-medium [&_strong]:text-foreground">
            {event.content} <span className="whitespace-nowrap text-xs">· {event.time}</span>
          </div>
        </li>
      ))}
    </ol>
  );
}
