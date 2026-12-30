"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";

interface Branch<T> { id: string; children?: T[] }

/** Open state and keyboard of a tree. Shared with the tree table. */
export function useTree<T extends Branch<T>>(nodes: T[], defaultOpen: string[] = []) {
  const [open, setOpen] = React.useState(() => new Set(defaultOpen));
  const [current, setCurrent] = React.useState(nodes[0]?.id);
  const refs = React.useRef(new Map<string, HTMLElement>());

  const rows: { node: T; depth: number; parent?: string; position: number; size: number }[] = [];
  const walk = (list: T[], depth: number, parent?: string) =>
    list.forEach((node, i) => {
      rows.push({ node, depth, parent, position: i + 1, size: list.length });
      if (open.has(node.id) && node.children) walk(node.children, depth + 1, node.id);
    });
  walk(nodes, 0);
  // Closing a branch can hide the current row. Tab must still find one.
  const tabbable = rows.some((row) => row.node.id === current) ? current : rows[0]?.node.id;

  const toggle = (id: string) =>
    setOpen((all) => {
      const next = new Set(all);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const focus = (id?: string) => {
    if (!id) return;
    setCurrent(id);
    refs.current.get(id)?.focus();
  };

  const rowProps = (index: number) => {
    const { node, depth, parent, position, size } = rows[index];
    const branch = !!node.children?.length;
    return {
      ref: (el: HTMLElement | null) => void (el ? refs.current.set(node.id, el) : refs.current.delete(node.id)),
      tabIndex: node.id === tabbable ? 0 : -1,
      "aria-level": depth + 1,
      "aria-posinset": position,
      "aria-setsize": size,
      "aria-expanded": branch ? open.has(node.id) : undefined,
      onFocus: () => setCurrent(node.id),
      onKeyDown: (e: React.KeyboardEvent) => {
        if (e.target !== e.currentTarget) return;
        const isOpen = open.has(node.id);
        if (e.key === "ArrowDown") focus(rows[index + 1]?.node.id);
        else if (e.key === "ArrowUp") focus(rows[index - 1]?.node.id);
        else if (e.key === "Home") focus(rows[0].node.id);
        else if (e.key === "End") focus(rows[rows.length - 1].node.id);
        else if (e.key === "ArrowRight" && branch) isOpen ? focus(rows[index + 1]?.node.id) : toggle(node.id);
        else if (e.key === "ArrowLeft") branch && isOpen ? toggle(node.id) : focus(parent);
        else return;
        e.preventDefault();
      },
    };
  };

  return { rows, open, toggle, rowProps };
}

export function TreeArrow({ open }: { open: boolean }) {
  return <HugeiconsIcon icon={ArrowRight01Icon} aria-hidden className={cn("size-3.5 transition-transform duration-150 motion-reduce:transition-none", open && "rotate-90")} />;
}

export interface TreeNode {
  id: string;
  label: string;
  icon?: React.ReactNode;
  /** Small text at the end of the row. */
  hint?: string;
  children?: TreeNode[];
}

export interface TreeViewProps {
  label: string;
  nodes: TreeNode[];
  /** Ids of the branches open at first. */
  defaultOpen?: string[];
  defaultSelected?: string;
  onSelect?: (node: TreeNode) => void;
  className?: string;
}

export function TreeView({ label, nodes, defaultOpen, defaultSelected, onSelect, className }: TreeViewProps) {
  const { rows, open, toggle, rowProps } = useTree(nodes, defaultOpen);
  const [selected, setSelected] = React.useState(defaultSelected);

  const select = (node: TreeNode) => {
    if (node.children?.length) toggle(node.id);
    else {
      setSelected(node.id);
      onSelect?.(node);
    }
  };

  return (
    <div role="tree" aria-label={label} className={cn("w-full text-[13px] text-foreground", className)}>
      {rows.map(({ node, depth }, i) => {
        const { onKeyDown, ...props } = rowProps(i);
        return (
          <div
            key={node.id}
            role="treeitem"
            aria-selected={selected === node.id}
            {...props}
            onClick={() => select(node)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                select(node);
              } else onKeyDown(e);
            }}
            className={cn(
              "relative flex h-7 cursor-default select-none items-center gap-1.5 rounded-md pr-2 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/40",
              selected === node.id ? "bg-muted font-medium" : "hover:bg-muted/60"
            )}
            style={{ paddingLeft: 6 + depth * 18 }}
          >
            {Array.from({ length: depth }, (_, d) => <span key={d} aria-hidden className="absolute inset-y-0 w-px bg-border" style={{ left: 13 + d * 18 }} />)}
            <span className="grid size-3.5 shrink-0 place-items-center text-muted-foreground">{!!node.children?.length && <TreeArrow open={open.has(node.id)} />}</span>
            {node.icon && <span aria-hidden className="text-muted-foreground [&_svg]:size-3.5">{node.icon}</span>}
            <span className="min-w-0 flex-1 truncate">{node.label}</span>
            {node.hint && <span className="text-xs font-normal text-muted-foreground">{node.hint}</span>}
          </div>
        );
      })}
    </div>
  );
}
