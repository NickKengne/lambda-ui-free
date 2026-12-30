"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown02Icon, ArrowUp02Icon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Checkbox } from "@/components/lambda/checkbox";
import { cn } from "@/lib/utils";

export interface Column<Row> {
  key: string;
  label: string;
  align?: "left" | "right";
  render: (row: Row) => React.ReactNode;
  /** Makes the column sortable. */
  sortValue?: (row: Row) => string | number;
}

export interface DataTableProps<Row> {
  caption: string;
  columns: Column<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string;
  /** Makes rows selectable. Returns the buttons shown for the selected rows. */
  selectionActions?: (selected: Row[], clear: () => void) => React.ReactNode;
  className?: string;
}

export function DataTable<Row>({ caption, columns, rows, rowKey, selectionActions, className }: DataTableProps<Row>) {
  const [sort, setSort] = React.useState<{ key: string; descending: boolean } | null>(null);

  const [picked, setPicked] = React.useState<Set<string>>(new Set());
  const last = React.useRef<number | null>(null);
  const shift = React.useRef(false);
  const selected = rows.filter((row) => picked.has(rowKey(row)));
  const clear = () => setPicked(new Set());

  const sorted = React.useMemo(() => {
    const value = columns.find((column) => column.key === sort?.key)?.sortValue;
    if (!sort || !value) return rows;
    return [...rows].sort((a, b) => {
      const [x, y] = [value(a), value(b)];
      const order = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
      return sort.descending ? -order : order;
    });
  }, [rows, columns, sort]);

  /** With Shift, everything between the last click and this one follows. */
  function pick(index: number, on: boolean) {
    const from = shift.current && last.current !== null ? last.current : index;
    const next = new Set(picked);
    for (const row of sorted.slice(Math.min(from, index), Math.max(from, index) + 1)) on ? next.add(rowKey(row)) : next.delete(rowKey(row));
    setPicked(next);
    last.current = index;
  }

  const table = (
    <div className={cn("w-full overflow-x-auto", !selectionActions && "rounded-[10px] border border-border bg-background", !selectionActions && className)}>
      <table className="w-full text-left text-[13px]">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-border text-xs text-muted-foreground">
            {selectionActions && (
              <th scope="col" className="w-9 pl-3">
                <Checkbox
                  aria-label="Select all rows"
                  className="mt-0"
                  checked={selected.length === rows.length && rows.length > 0 ? true : selected.length ? "indeterminate" : false}
                  onCheckedChange={(on) => setPicked(new Set(on === true ? rows.map(rowKey) : []))}
                />
              </th>
            )}
            {columns.map((column) => {
              const active = sort?.key === column.key;
              const Arrow = sort?.descending ? ArrowDown02Icon : ArrowUp02Icon;
              return (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={active ? (sort!.descending ? "descending" : "ascending") : undefined}
                  className={cn("h-8 whitespace-nowrap px-3 font-normal", column.align === "right" && "text-right")}
                >
                  {column.sortValue ? (
                    <button
                      type="button"
                      onClick={() => setSort({ key: column.key, descending: active ? !sort!.descending : false })}
                      className={cn("inline-flex items-center gap-1 rounded outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40", active && "text-foreground")}
                    >
                      {column.label}
                      {active && <HugeiconsIcon icon={Arrow} aria-hidden className="size-3" />}
                    </button>
                  ) : (
                    column.label
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row, i) => (
            <tr key={rowKey(row)} className="border-b border-border transition-colors last:border-0 hover:bg-muted/60 has-[[data-state=checked]]:bg-muted/60">
              {selectionActions && (
                <td className="w-9 pl-3">
                  <Checkbox
                    aria-label={`Select ${rowKey(row)}`}
                    className="mt-0"
                    checked={picked.has(rowKey(row))}
                    onClick={(e) => (shift.current = e.shiftKey)}
                    onCheckedChange={(on) => pick(i, on === true)}
                  />
                </td>
              )}
              {columns.map((column) => (
                <td key={column.key} className={cn("h-9 whitespace-nowrap px-3 text-foreground", column.align === "right" && "text-right tabular-nums")}>
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  if (!selectionActions) return table;
  return (
    <div className={cn("w-full overflow-hidden rounded-[10px] border border-border bg-background text-[13px]", className)}>
      {table}
      <div className="flex h-11 items-center gap-2 border-t border-border px-3 text-xs text-muted-foreground">
        <span role="status" className="mr-auto"><AnimatedCounter value={selected.length ? `${selected.length} selected` : `${rows.length} rows`} /></span>
        {selected.length > 0 && selectionActions(selected, clear)}
      </div>
    </div>
  );
}
