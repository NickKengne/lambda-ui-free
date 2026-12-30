"use client";

import * as React from "react";
import * as AvatarPrimitive from "@radix-ui/react-avatar";
import { cn } from "@/lib/utils";

const sizes = { xs: "size-[18px] text-[8px]", sm: "size-6 text-[10px]", md: "size-8 text-xs", lg: "size-10 text-sm" };
const presences = { online: "bg-emerald-500", away: "bg-amber-500", offline: "bg-muted-foreground" };

const Photos = React.createContext<Record<string, string>>({});

/** Gives every Avatar below it a photo by name, so lists only have to pass names. */
export function AvatarPhotos({ photos, children }: { photos: Record<string, string>; children: React.ReactNode }) {
  return <Photos.Provider value={photos}>{children}</Photos.Provider>;
}

export interface AvatarProps extends React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Root> {
  name: string;
  src?: string;
  size?: keyof typeof sizes;
  presence?: keyof typeof presences;
}

export function Avatar({ name, src, size = "md", presence, className, ...props }: AvatarProps) {
  const photo = React.useContext(Photos)[name];
  const image = src ?? photo;
  const initials = name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  return (
    <AvatarPrimitive.Root className={cn("relative inline-flex shrink-0 rounded-full", sizes[size], className)} {...props}>
      {image && <AvatarPrimitive.Image src={image} alt={name} className="size-full rounded-full object-cover" />}
      <AvatarPrimitive.Fallback
        // Leaves the photo time to load before showing initials
        delayMs={image ? 600 : undefined}
        role="img"
        aria-label={name}
        className="grid size-full place-items-center rounded-full border border-border bg-muted font-medium text-foreground"
      >
        {initials}
      </AvatarPrimitive.Fallback>
      {presence && (
        <span role="img" aria-label={presence} className={cn("absolute -bottom-px -right-px size-[28%] rounded-full ring-2 ring-background", presences[presence])} />
      )}
    </AvatarPrimitive.Root>
  );
}
