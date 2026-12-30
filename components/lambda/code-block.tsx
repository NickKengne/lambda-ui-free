import * as React from "react";
import { CopyButton } from "@/components/lambda/copy-button";
import { cn } from "@/lib/utils";

export interface CodeBlockProps {
  code: string;
  /** File name or language, shown in the header. */
  title?: string;
  lineNumbers?: boolean;
  /** Line numbers to underline with a quiet background, starting at 1. */
  highlight?: number[];
  /** Colors lines starting with + and -, and leaves the sign out of the copy. */
  diff?: boolean;
  className?: string;
}

/** In this order: comment, string, keyword, number, function call, tag. Bare links are matched first and left plain. */
const KINDS = ["comment", "string", "keyword", "number", "call", "tag"];
const TOKENS =
  /https?:\/\/\S+|(\/\*[\s\S]*?\*\/|\/\/[^\n]*|^\s*#\s[^\n]*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|(\b(?:import|from|export|default|const|let|var|function|return|if|else|for|while|of|in|new|class|extends|async|await|type|interface|as|true|false|null|undefined|throw|try|catch|switch|case|break)\b)|(\b\d[\d_.]*\b)|(\b[A-Za-z_$][\w$]*(?=\())|(<\/?[A-Z][\w.]*)/gm;

export const COLORS: Record<string, string> = {
  comment: "text-muted-foreground italic",
  string: "text-emerald-700 dark:text-emerald-400",
  keyword: "text-violet-700 dark:text-violet-400",
  number: "text-amber-700 dark:text-amber-400",
  call: "text-sky-700 dark:text-sky-400",
  tag: "text-sky-700 dark:text-sky-400",
};

/** Splits code into colored lines. Small on purpose: made for JavaScript, TypeScript, JSON and shell. */
export function tokenize(code: string) {
  const lines: { text: string; kind?: string }[][] = [[]];
  const push = (text: string, kind?: string) =>
    text.split("\n").forEach((piece, i) => {
      if (i) lines.push([]);
      if (piece) lines[lines.length - 1].push({ text: piece, kind });
    });
  let last = 0;
  for (const match of Array.from(code.matchAll(TOKENS))) {
    push(code.slice(last, match.index));
    push(match[0], KINDS.find((_, i) => match[i + 1] !== undefined));
    last = match.index! + match[0].length;
  }
  push(code.slice(last));
  return lines;
}

export function CodeBlock({ code, title, lineNumbers, highlight = [], diff, className }: CodeBlockProps) {
  const source = code.replace(/\n$/, "");
  const signs = diff ? source.split("\n").map((line) => line[0]) : [];
  const clean = diff ? source.replace(/^[+\- ]/gm, "") : source;
  const copied = diff ? clean.split("\n").filter((_, i) => signs[i] !== "-").join("\n") : source;

  return (
    <div className={cn("relative w-full overflow-hidden rounded-[10px] border border-border bg-background text-foreground", className)}>
      {title && (
        <div className="flex h-9 items-center border-b border-border px-3 text-xs text-muted-foreground">
          <span className="truncate">{title}</span>
        </div>
      )}
      <div className={cn("absolute right-1 z-10 bg-background", title ? "top-0.5" : "top-1")}>
        <CopyButton value={copied} />
      </div>
      <pre tabIndex={0} aria-label={title ?? "Code"} className="overflow-x-auto py-3 text-xs leading-5 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/40">
        <code className="block w-max min-w-full ">
          {tokenize(clean).map((line, i) => (
            <span
              key={i}
              className={cn(
                "flex px-3",
                highlight.includes(i + 1) && "bg-foreground/[.06]",
                signs[i] === "+" && "bg-emerald-500/10",
                signs[i] === "-" && "bg-red-500/10"
              )}
            >
              {lineNumbers && <span aria-hidden className="mr-4 w-5 shrink-0 select-none text-right tabular-nums text-muted-foreground/60">{i + 1}</span>}
              {diff && <span className="w-4 shrink-0 select-none text-muted-foreground">{signs[i] === "+" || signs[i] === "-" ? signs[i] : " "}</span>}
              <span className="whitespace-pre">
                {line.length ? line.map((token, t) => (token.kind ? <span key={t} className={COLORS[token.kind]}>{token.text}</span> : token.text)) : " "}
              </span>
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}
