"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { TickDouble02Icon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Avatar } from "@/components/lambda/avatar";
import { Button } from "@/components/lambda/button";
import { SegmentedControl } from "@/components/lambda/segmented-control";
import { cn } from "@/lib/utils";

export interface Notification {
  id: string;
  person: string;
  /** Reads after the person's name, for example "assigned you". */
  action: string;
  subject: string;
  time: string;
  unread?: boolean;
}

export interface NotificationCenterProps {
  notifications: Notification[];
  onOpen?: (id: string) => void;
  className?: string;
}

export function NotificationCenter({ notifications, onOpen, className }: NotificationCenterProps) {
  const [filter, setFilter] = React.useState("all");
  const [unread, setUnread] = React.useState(() => notifications.filter((n) => n.unread).map((n) => n.id));
  const visible = notifications.filter((n) => filter === "all" || unread.includes(n.id));

  return (
    <section aria-label="Notifications" className={cn("w-full max-w-sm overflow-hidden rounded-xl border border-border bg-background text-[13px]", className)}>
      <header className="flex items-center justify-between border-b border-border p-2">
        <SegmentedControl
          aria-label="Filter"
          value={filter}
          onValueChange={setFilter}
          options={[{ value: "all", label: "All" }, { value: "unread", label: <span>Unread <AnimatedCounter value={unread.length} /></span> }]}
        />
        <Button size="icon" variant="ghost" aria-label="Mark all as read" title="Mark all as read" disabled={!unread.length} onClick={() => setUnread([])}>
          <HugeiconsIcon icon={TickDouble02Icon} aria-hidden />
        </Button>
      </header>
      <ul className="max-h-80 overflow-y-auto p-1">
        {visible.map((n) => {
          const isUnread = unread.includes(n.id);
          return (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => {
                  setUnread((ids) => ids.filter((id) => id !== n.id));
                  onOpen?.(n.id);
                }}
                className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left outline-none transition-colors hover:bg-muted focus-visible:bg-muted"
              >
                <Avatar name={n.person} size="sm" />
                <span className="min-w-0 flex-1 leading-[18px]">
                  <span className={cn("block truncate", isUnread ? "font-medium text-foreground" : "text-muted-foreground")}>{n.subject}</span>
                  <span className="block truncate text-xs text-muted-foreground">{n.person} {n.action}</span>
                </span>
                <span className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
                  {n.time}
                  <span className={cn("size-1.5 rounded-full", isUnread && "bg-sky-500")}>{isUnread && <span className="sr-only">Unread</span>}</span>
                </span>
              </button>
            </li>
          );
        })}
        {!visible.length && <li className="py-12 text-center text-muted-foreground">You are all caught up</li>}
      </ul>
    </section>
  );
}
