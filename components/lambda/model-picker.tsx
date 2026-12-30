"use client";

import * as React from "react";
import { Command } from "cmdk";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, Search01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Mark } from "@/components/lambda/ai-kit";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/lambda/popover";
import { SegmentedControl } from "@/components/lambda/segmented-control";
import { cn } from "@/lib/utils";

export interface Model {
  id: string;
  name: string;
  provider: string;
  /** One short line: what it is good at. */
  note?: string;
  /** Shown before searching. */
  featured?: boolean;
  logo?: React.ReactNode;
}

export interface ModelPickerProps {
  models: Model[];
  value: string;
  onValueChange: (id: string) => void;
  efforts?: string[];
  effort?: string;
  onEffortChange?: (effort: string) => void;
  className?: string;
}

export function ModelPicker({ models, value, onValueChange, efforts, effort, onEffortChange, className }: ModelPickerProps) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const current = models.find((m) => m.id === value);
  const featured = models.filter((m) => m.featured);
  const rest = models.filter((m) => !m.featured);

  const row = (model: Model) => (
    <Command.Item
      key={model.id}
      value={`${model.name} ${model.provider} ${model.id}`}
      onSelect={() => {
        onValueChange(model.id);
        setOpen(false);
      }}
      className="flex cursor-default select-none items-center gap-2.5 rounded-md px-2 py-1.5 outline-none data-[selected=true]:bg-muted"
    >
      <Mark logo={model.logo} className="size-[18px]" />
      <span className="min-w-0 flex-1">
        <span className="block truncate">{model.name}</span>
        {model.note && <span className="block truncate text-xs text-muted-foreground">{model.note}</span>}
      </span>
      {model.id === value && <><HugeiconsIcon icon={Tick02Icon} aria-hidden className="size-3.5 shrink-0" /><span className="sr-only">Current</span></>}
    </Command.Item>
  );

  return (
    <Popover open={open} onOpenChange={(next) => { setOpen(next); setQuery(""); }}>
      <PopoverTrigger aria-label={`Model: ${current?.name ?? "none"}`} className={cn("inline-flex h-8 max-w-full items-center gap-2 rounded-lg px-2 text-[13px] font-medium text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40 data-[state=open]:bg-muted", className)}>
        {current && <Mark logo={current.logo} />}
        <span className="truncate">{current?.name ?? "Choose a model"}</span>
        {effort && <span className="text-muted-foreground">{effort}</span>}
        <HugeiconsIcon icon={ArrowDown01Icon} aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[288px] p-0">
        <Command label="Models" loop>
          <div className="flex h-9 items-center gap-2 border-b border-border px-3">
            <HugeiconsIcon icon={Search01Icon} aria-hidden className="size-3.5 shrink-0 text-muted-foreground" />
            <Command.Input value={query} onValueChange={setQuery} placeholder={`Search ${models.length} models`} className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground/70 md:text-[13px]" />
          </div>
          <Command.List className="max-h-72 overflow-y-auto p-1">
            <Command.Empty className="px-2 py-6 text-center text-muted-foreground">No model has this name.</Command.Empty>
            {featured.map(row)}
            {rest.length > 0 && (
              <Command.Group heading={featured.length ? "More models" : undefined} className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-2.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:text-muted-foreground">
                {rest.map((model) => row({ ...model, note: undefined }))}
              </Command.Group>
            )}
          </Command.List>
        </Command>
        {efforts && (
          <div className="flex items-center justify-between gap-3 border-t border-border py-2 pl-3 pr-2">
            <span className="text-muted-foreground">Effort</span>
            <SegmentedControl aria-label="Effort" options={efforts.map((e) => ({ value: e, label: e }))} value={effort} onValueChange={onEffortChange} />
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
