"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Clock01Icon } from "@hugeicons/core-free-icons";
import { fieldClass } from "@/components/lambda/input";
import { cn } from "@/lib/utils";

export interface TimePickerProps {
  label: string;
  /** 24-hour value, for example "09:30". */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Minutes between two suggestions. */
  step?: number;
  /** Shows 9:30 AM instead of 09:30. */
  hour12?: boolean;
  className?: string;
}

const two = (n: number) => String(n).padStart(2, "0");

/** Understands 9, 930, 9:30, 9.30pm and 21h30. */
export function parseTime(text: string) {
  const match = /^\s*(\d{1,2})(?:\s*[:h.]\s*|(?=\d{2}\b)|(?=\d{2}\s*[ap]))?(\d{2})?\s*(h|am?|pm?)?\s*$/i.exec(text);
  if (!match) return null;
  let hours = Number(match[1]);
  const minutes = Number(match[2] ?? 0);
  const half = match[3]?.[0].toLowerCase();
  if ((half === "a" || half === "p") && (hours < 1 || hours > 12)) return null;
  if (half === "p" && hours < 12) hours += 12;
  if (half === "a" && hours === 12) hours = 0;
  return hours < 24 && minutes < 60 ? `${two(hours)}:${two(minutes)}` : null;
}

export function TimePicker({ label, defaultValue = "", onValueChange, step = 30, hour12 = true, className }: TimePickerProps) {
  const id = React.useId();
  const list = React.useRef<HTMLUListElement>(null);
  const show = (value: string) => {
    if (!value || !hour12) return value;
    const [h, m] = value.split(":").map(Number);
    return `${h % 12 || 12}:${two(m)} ${h < 12 ? "AM" : "PM"}`;
  };
  const [value, setValue] = React.useState(defaultValue);
  const [text, setText] = React.useState(show(defaultValue));
  const [open, setOpen] = React.useState(false);
  const [active, setActive] = React.useState(-1);
  const slots = React.useMemo(() => Array.from({ length: Math.floor(1440 / step) }, (_, i) => `${two(Math.floor((i * step) / 60))}:${two((i * step) % 60)}`), [step]);

  const near = (time: string | null) => {
    if (!time) return -1;
    const [h, m] = time.split(":").map(Number);
    return Math.min(slots.length - 1, Math.round((h * 60 + m) / step));
  };
  // The list opens on the current time, not at midnight
  React.useEffect(() => {
    const el = list.current;
    const item = el?.children[active] as HTMLElement | undefined;
    if (open && el && item) el.scrollTop = item.offsetTop - el.clientHeight / 2 + item.clientHeight / 2;
  }, [open, active]);

  function commit(next: string | null) {
    setOpen(false);
    const safe = next ?? value;
    setText(show(safe));
    if (safe === value) return;
    setValue(safe);
    onValueChange?.(safe);
  }
  const start = () => {
    setActive(near(value || "09:00"));
    setOpen(true);
  };

  return (
    <div className={cn("relative grid w-full gap-1.5", className)}>
      <label htmlFor={id} className="text-[13px] font-medium text-foreground">{label}</label>
      <div className="relative">
        <HugeiconsIcon icon={Clock01Icon} aria-hidden className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
        <input
          id={id}
          role="combobox"
          autoComplete="off"
          aria-expanded={open}
          aria-controls={`${id}-list`}
          aria-activedescendant={open && active >= 0 ? `${id}-${active}` : undefined}
          placeholder={show("09:00")}
          value={text}
          onFocus={(e) => {
            e.currentTarget.select();
            start();
          }}
          onClick={() => !open && start()}
          onChange={(e) => {
            setText(e.target.value);
            setActive(near(parseTime(e.target.value)));
            setOpen(true);
          }}
          onBlur={() => commit(text.trim() ? parseTime(text) : value)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              if (!open) return start();
              const next = Math.min(slots.length - 1, Math.max(0, active + (e.key === "ArrowDown" ? 1 : -1)));
              setActive(next);
              setText(show(slots[next]));
            } else if (e.key === "Enter" && open) {
              e.preventDefault();
              commit(parseTime(text));
            } else if (e.key === "Escape" && open) commit(value);
          }}
          className={cn(fieldClass, "h-8 pl-8 tabular-nums")}
        />
      </div>
      <ul ref={list} id={`${id}-list`} role="listbox" aria-label={label} hidden={!open} className="absolute inset-x-0 top-full z-20 mt-1 max-h-52 overflow-y-auto rounded-[10px] border border-border bg-popover p-1 text-[13px] text-popover-foreground shadow-lg">
        {slots.map((slot, i) => (
          <li
            key={slot}
            id={`${id}-${i}`}
            role="option"
            aria-selected={slot === value}
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => commit(slot)}
            className={cn("cursor-default select-none rounded-md px-2 py-1.5 tabular-nums hover:bg-muted", i === active && "bg-muted")}
          >
            {show(slot)}
          </li>
        ))}
      </ul>
    </div>
  );
}
