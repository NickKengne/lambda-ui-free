"use client";

import * as React from "react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { FavouriteIcon, StarIcon } from "@hugeicons/core-free-icons";
import { Accordion } from "@/components/lambda/accordion";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Avatar } from "@/components/lambda/avatar";
import { Breadcrumb } from "@/components/lambda/breadcrumb";
import { Button } from "@/components/lambda/button";
import { NumberField } from "@/components/lambda/number-field";
import { ring } from "@/components/lambda/page-kit";
import { toast } from "@/components/lambda/toast";
import { cn } from "@/lib/utils";

export interface DetailColor { name: string; hex: string }
export interface DetailSize { name: string; detail?: string; price: number; /** 0 is sold out. */ stock: number }
export interface DetailReview { id: string; person: string; rating: number; date: string; title: string; text: string; bought?: string }

export interface ProductDetailProps {
  name: string;
  text: string;
  breadcrumb?: { label: string; href?: string }[];
  colors: DetailColor[];
  sizes: DetailSize[];
  /** Draws or loads each view in the chosen color. */
  views: { label: string; image: (color: DetailColor) => React.ReactNode }[];
  facts?: { icon: IconSvgElement; text: string }[];
  details?: { title: string; content: React.ReactNode }[];
  rating: number;
  /** How many people gave 5, 4, 3, 2 and 1 stars. */
  ratings: [number, number, number, number, number];
  reviews: DetailReview[];
  related?: { name: string; price: string; href: string; image: React.ReactNode }[];
  currency?: string;
  onAdd: (item: { color: string; size: string; quantity: number }) => Promise<void>;
  onSave?: (saved: boolean) => void;
  className?: string;
}

const Stars = ({ value }: { value: number }) => <span role="img" aria-label={`${value} out of 5`} className="flex gap-0.5">{[1, 2, 3, 4, 5].map((n) => <svg key={n} aria-hidden viewBox="0 0 16 16" className={cn("size-3.5", n <= Math.round(value) ? "fill-amber-500" : "fill-foreground/15")}><path d="M8 1.2l2.05 4.3 4.7.63-3.45 3.27.87 4.68L8 11.8l-4.17 2.28.87-4.68L1.25 6.13l4.7-.63z" /></svg>)}</span>;

export function ProductDetail({ name, text, breadcrumb, colors, sizes, views, facts = [], details = [], rating, ratings, reviews, related = [], currency = "USD", onAdd, onSave, className }: ProductDetailProps) {
  const [color, setColor] = React.useState(colors[0]);
  const [size, setSize] = React.useState(sizes.find((s) => s.stock > 0) ?? sizes[0]);
  const [quantity, setQuantity] = React.useState(1);
  const [view, setView] = React.useState(0);
  const [saved, setSaved] = React.useState(false);
  const [adding, setAdding] = React.useState(false);
  const [stars, setStars] = React.useState<number | null>(null);
  const [away, setAway] = React.useState(false);
  const strip = React.useRef<HTMLDivElement>(null);
  const buy = React.useRef<HTMLDivElement>(null);
  const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency, minimumFractionDigits: n % 1 ? 2 : 0 });
  const count = ratings.reduce((a, b) => a + b, 0);
  const listed = reviews.filter((r) => stars === null || r.rating === stars);

  // The bar at the bottom of a phone shows once the button left the screen
  React.useEffect(() => {
    const read = () => setAway((buy.current?.getBoundingClientRect().bottom ?? 1) < 0);
    // Captured, so it works whichever box scrolls
    window.addEventListener("scroll", read, { capture: true, passive: true });
    return () => window.removeEventListener("scroll", read, { capture: true });
  }, []);
  function show(i: number) {
    const to = Math.min(views.length - 1, Math.max(0, i));
    setView(to);
    strip.current?.scrollTo({ left: to * strip.current.clientWidth, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  async function add() {
    setAdding(true);
    try {
      await onAdd({ color: color.name, size: size.name, quantity });
      toast({ title: "Added to the cart", description: `${quantity} ${name}, ${color.name}, ${size.name}`, tone: "success" });
    } catch {
      toast({ title: "Not added", description: "Try again in a moment.", tone: "error" });
    }
    setAdding(false);
  }
  const sold = size.stock < 1;
  const action = (wide?: boolean) => <Button className={cn("rounded-full bg-foreground text-background hover:bg-foreground/85", "h-10", wide && "w-full")} disabled={sold} loading={adding} onClick={add}>{sold ? "Sold out" : <span className="flex whitespace-pre">Add to cart, <AnimatedCounter value={money(size.price * quantity)} /></span>}</Button>;

  return (
    <div className={cn("relative h-full w-full overflow-y-auto bg-background text-[13px] text-foreground", className)}>
      <div className="mx-auto max-w-6xl px-5 pb-24 pt-6">
        {breadcrumb && <Breadcrumb items={breadcrumb} className="mb-5" />}
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-14">
          <section aria-label="Pictures" className="min-w-0 self-start md:sticky md:top-6">
            <div className="group relative">
              <div ref={strip} tabIndex={0} role="group" aria-label={`${views[view].label}, ${view + 1} of ${views.length}`} onKeyDown={(e) => { const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (by) { e.preventDefault(); show(view + by); } }} onScroll={(e) => setView(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} className={cn("flex snap-x snap-mandatory overflow-x-auto rounded-xl bg-muted [scrollbar-width:none] [&::-webkit-scrollbar]:hidden", ring)}>
                {views.map((v) => <div key={v.label} role="img" aria-label={`${name} in ${color.name}, ${v.label}`} className="aspect-square w-full shrink-0 snap-center [&>*]:size-full [&>*]:object-cover">{v.image(color)}</div>)}
              </div>
              <span className="absolute bottom-3 right-3 rounded-md bg-background px-2 py-1 text-xs tabular-nums"><AnimatedCounter value={`${view + 1} / ${views.length}`} /></span>
            </div>
            <div role="group" aria-label="Views" className="mt-3 flex gap-2.5">{views.map((v, i) => <button key={v.label} type="button" aria-label={v.label} aria-pressed={i === view} onClick={() => show(i)} className={cn("size-16 overflow-hidden rounded-lg border bg-muted transition-colors [&>*]:size-full [&>*]:object-cover", i === view ? "border-foreground" : "border-transparent hover:border-foreground/30", ring)}>{v.image(color)}</button>)}</div>
          </section>
          <section aria-label="Order">
            <div className="flex items-start gap-3"><h1 className="flex-1 text-balance font-display text-3xl font-medium tracking-tight">{name}</h1>{onSave && <button type="button" aria-label={saved ? "Saved" : "Save for later"} aria-pressed={saved} onClick={() => { setSaved(!saved); onSave(!saved); }} className={cn("grid size-9 shrink-0 place-items-center rounded-lg border border-border transition-colors hover:bg-muted", saved && "text-red-500 [&_path]:fill-current", ring)}><HugeiconsIcon icon={FavouriteIcon} aria-hidden className="size-4" /></button>}</div>
            <a href="#reviews" className={cn("mt-2.5 inline-flex items-center gap-2 rounded-md text-muted-foreground hover:text-foreground", ring)}><Stars value={rating} />{rating} from {count.toLocaleString("en-US")} reviews</a>
            <p className="mt-5 text-2xl font-medium tabular-nums tracking-tight"><AnimatedCounter value={money(size.price)} rollIn /></p>
            <p className="mt-4 max-w-prose text-sm leading-relaxed text-muted-foreground">{text}</p>
            <div className="mt-7"><p><span className="text-muted-foreground">Color</span> <span className="font-medium">{color.name}</span></p><div role="radiogroup" aria-label="Color" className="-ml-1 mt-2 flex gap-1.5">{colors.map((c) => <button key={c.name} type="button" role="radio" aria-checked={c.name === color.name} aria-label={c.name} onClick={() => setColor(c)} className={cn("grid size-9 place-items-center rounded-full border transition-colors", c.name === color.name ? "border-foreground" : "border-transparent hover:border-foreground/30", ring)}><span aria-hidden className="size-7 rounded-full border border-foreground/15" style={{ background: c.hex }} /></button>)}</div></div>
            <div className="mt-6"><p className="text-muted-foreground">Size</p><div role="radiogroup" aria-label="Size" className="mt-2 grid grid-cols-3 gap-2">{sizes.map((s) => <button key={s.name} type="button" role="radio" aria-checked={s.name === size.name} onClick={() => { setSize(s); setQuantity(1); }} className={cn("rounded-[10px] border px-3 py-2.5 text-left transition-colors", s.name === size.name ? "border-foreground ring-1 ring-foreground" : "border-border hover:border-foreground/30", !s.stock && "text-muted-foreground", ring)}><span className="block font-medium">{s.name}</span><span className="block text-xs text-muted-foreground">{s.stock ? s.detail : "Sold out"}</span></button>)}</div></div>
            <div ref={buy} className="mt-6 flex items-end gap-2.5"><NumberField key={size.name} label="Quantity" defaultValue={1} min={1} max={Math.max(1, size.stock)} onValueChange={setQuantity} className="shrink-0 [&>div]:h-10" /><div className="flex-1">{action(true)}</div></div>
            <p aria-live="polite" className={cn("mt-2.5 text-xs", size.stock && size.stock <= 5 ? "text-amber-700 dark:text-amber-400" : "text-muted-foreground")}>{sold ? "Another size may be ready to ship." : size.stock <= 5 ? <AnimatedCounter value={`Only ${size.stock} left`} /> : "In stock"}</p>
            {facts.length > 0 && <ul className="mt-6 grid gap-2.5 border-t border-border pt-5">{facts.map((f) => <li key={f.text} className="flex items-center gap-2.5 text-muted-foreground"><HugeiconsIcon icon={f.icon} aria-hidden className="size-4 shrink-0" />{f.text}</li>)}</ul>}
            {details.length > 0 && <Accordion className="mt-6" items={details} />}
          </section>
        </div>
        <section id="reviews" aria-label="Reviews" className="mt-20 grid scroll-mt-6 gap-10 border-t border-border pt-10 md:grid-cols-[240px_minmax(0,1fr)]">
          <div>
            <h2 className="text-lg font-medium tracking-tight">Reviews</h2>
            <p className="mt-3 flex items-end gap-2"><span className="text-4xl font-medium tabular-nums tracking-tight"><AnimatedCounter value={rating.toFixed(1)} rollIn /></span><span className="pb-1.5"><Stars value={rating} /></span></p>
            <ul className="mt-5 grid gap-0.5">{ratings.map((n, i) => { const star = 5 - i; return <li key={star}><button type="button" aria-pressed={stars === star} aria-label={`${star} stars, ${n} reviews`} onClick={() => setStars(stars === star ? null : star)} className={cn("-mx-2 flex w-[calc(100%+16px)] items-center gap-2.5 rounded-md px-2 py-1 transition-[opacity,background-color] hover:bg-muted", stars !== null && stars !== star && "opacity-40", ring)}><span className="flex w-6 items-center gap-1 tabular-nums">{star}<HugeiconsIcon icon={StarIcon} aria-hidden className="size-3 text-muted-foreground" /></span><span aria-hidden className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-amber-400" style={{ width: `${(n / Math.max(...ratings)) * 100}%` }} /></span><span className="w-8 text-right text-xs tabular-nums text-muted-foreground">{n}</span></button></li>; })}</ul>
          </div>
          {listed.length ? <ul className="grid gap-7">{listed.map((r) => <li key={r.id} className="flex gap-3.5"><Avatar name={r.person} /><div className="min-w-0"><p className="flex flex-wrap items-center gap-x-2.5"><span className="font-medium">{r.person}</span><span className="text-xs text-muted-foreground">{r.date}</span></p><div className="mt-1.5 flex items-center gap-2.5"><Stars value={r.rating} />{r.bought && <span className="text-xs text-muted-foreground">{r.bought}</span>}</div><h3 className="mt-3 text-sm font-medium">{r.title}</h3><p className="mt-1 max-w-[62ch] text-sm leading-relaxed text-muted-foreground">{r.text}</p></div></li>)}</ul> : <p className="py-10 text-muted-foreground">No written review with {stars} {stars === 1 ? "star" : "stars"} here. <button type="button" onClick={() => setStars(null)} className={cn("rounded text-foreground underline underline-offset-4", ring)}>Show all</button></p>}
        </section>
        {related.length > 0 && <section aria-label="Goes well with" className="mt-16 border-t border-border pt-10"><h2 className="text-lg font-medium tracking-tight">Goes well with</h2><ul className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-4">{related.map((r) => <li key={r.name}><a href={r.href} className={cn("group block rounded-xl", ring)}><div aria-hidden className="aspect-[4/5] overflow-hidden rounded-xl bg-muted [&>*]:size-full [&>*]:object-cover">{r.image}</div><span className="mt-3 flex justify-between gap-3"><span className="font-medium group-hover:underline group-hover:underline-offset-4">{r.name}</span><span className="tabular-nums">{r.price}</span></span></a></li>)}</ul></section>}
      </div>
      <div inert={away ? undefined : ("" as never)} className={cn("sticky bottom-0 z-30 border-t border-border bg-background p-3 transition-[transform,opacity] duration-200 motion-reduce:transition-none md:hidden", !away && "pointer-events-none translate-y-full opacity-0")}>{action(true)}</div>
    </div>
  );
}
