import * as React from "react";
import { Avatar } from "@/components/lambda/avatar";
import { cn } from "@/lib/utils";

export interface AvatarGroupProps extends React.HTMLAttributes<HTMLUListElement> {
  people: { name: string; src?: string }[];
  /** Avatars shown before the +N counter. */
  max?: number;
}

export function AvatarGroup({ people, max = 4, className, ...props }: AvatarGroupProps) {
  const rest = people.length - max;
  const tile = "grid size-7 place-items-center overflow-hidden rounded-full border border-border bg-muted text-[10px] font-medium text-foreground ring-2 ring-background";

  return (
    <ul className={cn("flex -space-x-1.5", className)} {...props}>
      {people.slice(0, max).map((person) => (
        <li key={person.name} title={person.name} className="flex">
          <Avatar name={person.name} src={person.src} className="size-7 rounded-full text-[10px] ring-2 ring-background" />
        </li>
      ))}
      {rest > 0 && (
        <li>
          <span className={cn(tile, "text-muted-foreground")} aria-label={`${rest} more`}>
            +{rest}
          </span>
        </li>
      )}
    </ul>
  );
}
