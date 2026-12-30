"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Avatar } from "@/components/lambda/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/lambda/dropdown-menu";
import { cn } from "@/lib/utils";

const STATUSES = {
  progress: { label: "In progress", color: "#f0b429", fill: 0.5 },
  review: { label: "In review", color: "#2fb380", fill: 0.75 },
  todo: { label: "To do", color: "#8a8f98", fill: 0 },
  done: { label: "Done", color: "#7c78e0", fill: 1 },
};

export type IssueStatus = keyof typeof STATUSES;

export interface Issue {
  id: string;
  title: string;
  status: IssueStatus;
  /** 0 none, 1 low, 2 medium, 3 high. */
  priority: 0 | 1 | 2 | 3;
  label?: { name: string; color: string };
  assignee?: string;
  date: string;
}

export function StatusIcon({ status, className }: { status: IssueStatus; className?: string }) {
  const { color, fill } = STATUSES[status];
  return (
    <svg aria-hidden viewBox="0 0 14 14" fill="none" className={cn("size-3.5 shrink-0", className)} style={{ color }}>
      <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.5" />
      {fill > 0 && (
        <circle cx="7" cy="7" r="2" stroke="currentColor" strokeWidth="4" pathLength={1} strokeDasharray={`${fill} 1`} transform="rotate(-90 7 7)" />
      )}
    </svg>
  );
}

function Priority({ level }: { level: Issue["priority"] }) {
  return (
    <svg role="img" aria-label={`${["No", "Low", "Medium", "High"][level]} priority`} viewBox="0 0 14 14" className="size-3.5 shrink-0 fill-muted-foreground">
      {[1, 2, 3].map((n) => (
        <rect key={n} x={n * 4 - 2.5} y={11 - n * 3} width="2.5" height={n * 3} rx="0.75" opacity={n <= level ? 1 : 0.3} />
      ))}
    </svg>
  );
}

export interface IssueListProps {
  issues: Issue[];
  onStatusChange?: (id: string, status: IssueStatus) => void;
  className?: string;
}

export function IssueList({ issues: initial, onStatusChange, className }: IssueListProps) {
  const [issues, setIssues] = React.useState(initial);
  const [closed, setClosed] = React.useState<IssueStatus[]>([]);

  function move(id: string, status: IssueStatus) {
    setIssues((all) => all.map((issue) => (issue.id === id ? { ...issue, status } : issue)));
    onStatusChange?.(id, status);
  }

  return (
    <div className={cn("w-full text-[13px] text-foreground", className)}>
      {(Object.keys(STATUSES) as IssueStatus[]).map((status) => {
        const group = issues.filter((issue) => issue.status === status);
        if (!group.length) return null;
        const open = !closed.includes(status);
        return (
          <section key={status} aria-label={STATUSES[status].label}>
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setClosed(open ? [...closed, status] : closed.filter((s) => s !== status))}
              className="flex h-9 w-full items-center gap-2 border-b border-border bg-muted/60 px-4 font-medium outline-none focus-visible:bg-muted"
            >
              <StatusIcon status={status} />
              {STATUSES[status].label}
              <span className="font-normal tabular-nums text-muted-foreground"><AnimatedCounter value={group.length} /></span>
              <HugeiconsIcon icon={ArrowDown01Icon} aria-hidden className={cn("ml-auto size-3.5 text-muted-foreground transition-transform", !open && "-rotate-90")} />
            </button>
            {open && (
              <ul>
                {group.map((issue) => (
                  <li key={issue.id} className="flex h-10 items-center gap-2.5 border-b border-border px-4 transition-colors hover:bg-muted/40">
                    <Priority level={issue.priority} />
                    <span className="hidden w-14 shrink-0 text-xs tabular-nums text-muted-foreground sm:block">{issue.id}</span>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        aria-label={`Status of ${issue.id}: ${STATUSES[issue.status].label}`}
                        className="-m-1 rounded p-1 outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40"
                      >
                        <StatusIcon status={issue.status} />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="min-w-40">
                        {(Object.keys(STATUSES) as IssueStatus[]).map((next) => (
                          <DropdownMenuItem
                            key={next}
                            onSelect={() => move(issue.id, next)}
                            icon={<StatusIcon status={next} />}
                          >
                            <span className="flex items-center justify-between">
                              {STATUSES[next].label}
                              {next === issue.status && <HugeiconsIcon icon={Tick02Icon} aria-label="current" />}
                            </span>
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                    <span className="min-w-0 flex-1 truncate">{issue.title}</span>
                    {issue.label && (
                      <span className="hidden h-[22px] items-center gap-1.5 rounded-full border border-border px-2 text-xs text-muted-foreground md:inline-flex">
                        <span aria-hidden className="size-2 rounded-full" style={{ background: issue.label.color }} />
                        {issue.label.name}
                      </span>
                    )}
                    <span className="hidden w-12 text-right text-xs text-muted-foreground sm:block">{issue.date}</span>
                    {issue.assignee ? (
                      <Avatar name={issue.assignee} size="xs" />
                    ) : (
                      <span role="img" aria-label="Unassigned" className="size-[18px] shrink-0 rounded-full border border-dashed border-muted-foreground/50" />
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
