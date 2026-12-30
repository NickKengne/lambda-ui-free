"use client";

import * as React from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, FilterHorizontalIcon, MinusSignIcon, PlusSignIcon, ShoppingBag01Icon, StarIcon } from "@hugeicons/core-free-icons";
import { AnimatedCounter } from "@/components/lambda/animated-counter";
import { Button } from "@/components/lambda/button";
import { Drawer, DrawerContent } from "@/components/lambda/drawer";
import { ring } from "@/components/lambda/page-kit";
import { RangeHistogram } from "@/components/lambda/range-histogram";
import { Select } from "@/components/lambda/select";
import { SlidingHighlight } from "@/components/lambda/sliding-highlight";
import { Switch } from "@/components/lambda/switch";
import { undoToast } from "@/components/lambda/undo-toast";
import { cn } from "@/lib/utils";

export interface ShopColor { name: string; hex: string }
export interface ShopProduct { id: string; name: string; detail?: string; category: string; price: number; /** Price before a discount. */ was?: number; colors: ShopColor[]; /** Draws or loads the product in one color. */ image: (color: ShopColor) => React.ReactNode; rating?: number; reviews?: number; /** 0 is sold out. */ stock: number; isNew?: boolean }
export interface CartLine { product: string; color: string; quantity: number }

export interface ProductListingProps {
  title: string;
  text?: string;
  products: ShopProduct[];
  currency?: string;
  /** Orders above this amount ship for free. */
  freeShipping?: number;
  defaultCart?: CartLine[];
  onOpen?: (id: string, color: string) => void;
  onCheckout: (cart: CartLine[]) => Promise<void>;
  className?: string;
}

const SORTS = [{ value: "featured", label: "Featured" }, { value: "low", label: "Price, low to high" }, { value: "high", label: "Price, high to low" }, { value: "rating", label: "Best rated" }];

export function ProductListing({ title, text, products, currency = "USD", freeShipping, defaultCart = [], onOpen, onCheckout, className }: ProductListingProps) {
  const [category, setCategory] = React.useState("All");
  const [sort, setSort] = React.useState("featured");
  const [tones, setTones] = React.useState<string[]>([]);
  const [stocked, setStocked] = React.useState(false);
  const [picked, setPicked] = React.useState<Record<string, string>>({});
  const [cart, setCart] = React.useState(defaultCart);
  const [panel, setPanel] = React.useState<"cart" | "filters" | null>(null);
  const [paying, setPaying] = React.useState(false);
  const [resets, setResets] = React.useState(0);
  const prices = products.map((p) => p.price);
  const low = Math.floor(Math.min(...prices) / 10) * 10;
  const high = Math.ceil(Math.max(...prices) / 10) * 10;
  const [range, setRange] = React.useState<[number, number]>([low, high]);
  const money = (n: number) => n.toLocaleString("en-US", { style: "currency", currency, minimumFractionDigits: n % 1 ? 2 : 0 });
  const categories = ["All", ...Array.from(new Set(products.map((p) => p.category)))];
  const colors = Array.from(new Map(products.flatMap((p) => p.colors.map((c) => [c.name, c] as const))).values());
  const bars = Array.from({ length: 12 }, (_, i) => { const step = (high - low) / 12; return products.filter((p) => p.price >= low + i * step && (p.price < low + (i + 1) * step || i === 11)).length; });

  const passes = (p: ShopProduct) => p.price >= range[0] && p.price <= range[1] && (!tones.length || p.colors.some((c) => tones.includes(c.name))) && (!stocked || p.stock > 0);
  const shown = products.filter((p) => (category === "All" || p.category === category) && passes(p));
  if (sort !== "featured") shown.sort((a, b) => (sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : (b.rating ?? 0) - (a.rating ?? 0)));
  const filtered = tones.length + (stocked ? 1 : 0) + (range[0] > low || range[1] < high ? 1 : 0);
  const reset = () => { setTones([]); setStocked(false); setRange([low, high]); setResets((n) => n + 1); };
  // The color shown follows the filter, until someone picks another one
  const colorOf = (p: ShopProduct) => p.colors.find((c) => c.name === picked[p.id]) ?? p.colors.find((c) => tones.includes(c.name)) ?? p.colors[0];

  const lines = cart.flatMap((l) => { const p = products.find((x) => x.id === l.product); return p ? [{ ...l, p, tone: p.colors.find((c) => c.name === l.color) ?? p.colors[0] }] : []; });
  const pieces = lines.reduce((a, l) => a + l.quantity, 0);
  const total = lines.reduce((a, l) => a + l.quantity * l.p.price, 0);
  const inCart = (id: string) => cart.filter((l) => l.product === id).reduce((a, l) => a + l.quantity, 0);
  const same = (l: CartLine, product: string, color: string) => l.product === product && l.color === color;
  function add(p: ShopProduct, color: string, by = 1) {
    if (by > 0 && inCart(p.id) >= p.stock) return;
    const line = cart.find((l) => same(l, p.id, color));
    if (line && line.quantity + by < 1) {
      const before = cart;
      setCart(cart.filter((l) => l !== line));
      undoToast({ title: `${p.name} removed`, onUndo: () => setCart(before) });
    } else setCart(line ? cart.map((l) => (l === line ? { ...l, quantity: l.quantity + by } : l)) : [...cart, { product: p.id, color, quantity: 1 }]);
  }
  const swatch = (c: ShopColor, on: boolean, act: () => void, label = c.name) => <button key={c.name} type="button" title={c.name} aria-label={label} aria-pressed={on} onClick={act} className={cn("relative grid size-6 place-items-center rounded-full border transition-colors after:absolute after:-inset-1", on ? "border-foreground" : "border-transparent hover:border-foreground/30", ring)}><span aria-hidden className="size-4 rounded-full border border-foreground/15" style={{ background: c.hex }} /></button>;

  const filters = (
    <div className="grid gap-7">
      <RangeHistogram key={resets} label="Price" counts={bars} min={low} max={high} step={5} defaultValue={range} onValueChange={setRange} format={money} />
      <div><h3 className="font-medium">Color</h3><div className="mt-2.5 flex flex-wrap gap-1.5">{colors.map((c) => swatch(c, tones.includes(c.name), () => setTones(tones.includes(c.name) ? tones.filter((t) => t !== c.name) : [...tones, c.name])))}</div></div>
      <label className="flex items-center justify-between gap-3"><span className="font-medium">Only what is in stock</span><Switch checked={stocked} onCheckedChange={setStocked} /></label>
      {filtered > 0 && <Button variant="secondary" size="sm" className="justify-self-start rounded-full" onClick={reset}>Clear filters</Button>}
    </div>
  );

  return (
    <div className={cn("h-full w-full overflow-y-auto bg-background text-[13px] text-foreground", className)}>
      <div className="mx-auto max-w-6xl px-5 pb-20 pt-10">
        <header className="flex items-start gap-4">
          <div className="min-w-0 flex-1"><h1 className="font-display text-3xl font-medium tracking-tight">{title}</h1>{text && <p className="mt-2 max-w-md text-sm text-muted-foreground">{text}</p>}</div>
          <Button className="rounded-full" variant="secondary" onClick={() => setPanel("cart")} aria-label={`Cart, ${pieces} ${pieces === 1 ? "item" : "items"}`}><HugeiconsIcon icon={ShoppingBag01Icon} aria-hidden /><AnimatedCounter value={pieces} /></Button>
        </header>
        <div className="sticky top-0 z-20 -mx-5 mt-8 flex items-center gap-2 border-b border-border bg-background px-5 py-2">
          <div role="group" aria-label="Category" className="relative -ml-2.5 flex min-w-0 flex-1 gap-0.5 overflow-x-auto">
            <SlidingHighlight className="rounded-full bg-foreground/[.06]" />
            {categories.map((c) => <button key={c} type="button" aria-pressed={c === category} onClick={() => setCategory(c)} className={cn("relative flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-inset aria-pressed:font-medium aria-pressed:text-foreground", ring)}>{c}<span className="text-xs opacity-60"><AnimatedCounter value={products.filter((p) => (c === "All" || p.category === c) && passes(p)).length} /></span></button>)}
          </div>
          <Button variant="secondary" className="shrink-0 lg:hidden rounded-full" aria-label="Filters" onClick={() => setPanel("filters")}><HugeiconsIcon icon={FilterHorizontalIcon} aria-hidden />{filtered > 0 && <AnimatedCounter value={filtered} />}</Button>
          <Select aria-label="Sort" className="w-44 shrink-0 max-sm:hidden" value={sort} onValueChange={setSort} options={SORTS} />
        </div>
        <div className="mt-7 grid gap-10 lg:grid-cols-[208px_minmax(0,1fr)]">
          <aside aria-label="Filters" className="hidden lg:block"><div className="sticky top-20">{filters}</div></aside>
          {shown.length ? (
            <ul className="grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3">
              {shown.map((p) => {
                const color = colorOf(p);
                const left = p.stock - inCart(p.id);
                return (
                  <li key={p.id} className="group relative flex flex-col">
                    <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-muted">
                      <div className={cn("size-full transition-transform duration-300 [transition-timing-function:cubic-bezier(.2,.8,.2,1)] group-hover:scale-[1.03] motion-reduce:transition-none [&>*]:size-full [&>*]:object-cover", !p.stock && "opacity-50")}>{p.image(color)}</div>
                      {(p.isNew || p.was || !p.stock) && <span className="absolute left-2.5 top-2.5 rounded-md bg-background px-2 py-1 text-xs font-medium leading-none">{!p.stock ? "Sold out" : p.was ? `${Math.round((1 - p.price / p.was) * 100)}% off` : "New"}</span>}
                      <button type="button" disabled={left < 1} aria-label={`Add ${p.name} in ${color.name} to the cart`} onClick={() => add(p, color.name)} className={cn("absolute bottom-2.5 right-2.5 z-10 grid size-9 place-items-center rounded-lg border border-border bg-background transition-[opacity,transform,background-color] hover:bg-muted active:scale-95 disabled:hidden md:opacity-0 md:focus-visible:opacity-100 md:group-hover:opacity-100 [@media(hover:none)]:opacity-100", ring)}><HugeiconsIcon icon={PlusSignIcon} aria-hidden className="size-4" /></button>
                    </div>
                    <div className="mt-3 flex items-start justify-between gap-3">
                      <div className="min-w-0"><h2><button type="button" onClick={() => onOpen?.(p.id, color.name)} className="text-left font-medium outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-ring/40">{p.name}</button></h2>{p.detail && <p className="truncate text-xs text-muted-foreground">{p.detail}</p>}</div>
                      <p className="shrink-0 text-right tabular-nums">{money(p.price)}{p.was && <s className="block text-xs text-muted-foreground"><span className="sr-only">Before </span>{money(p.was)}</s>}</p>
                    </div>
                    <div className="mt-2 flex min-h-6 items-center justify-between gap-2">
                      <div className="relative z-10 -ml-1 flex">{p.colors.length > 1 && p.colors.map((c) => swatch(c, c.name === color.name, () => setPicked({ ...picked, [p.id]: c.name }), `${p.name} in ${c.name}`))}</div>
                      {p.rating && <span className="flex items-center gap-1 text-xs tabular-nums text-muted-foreground"><HugeiconsIcon icon={StarIcon} aria-hidden className="size-3" />{p.rating}<span className="max-sm:hidden">({p.reviews})</span></span>}
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : <div className="grid justify-items-center gap-3 self-start py-24 text-center"><p>Nothing matches these filters.</p><Button className="rounded-full" variant="secondary" size="sm" onClick={() => { reset(); setCategory("All"); }}>Clear everything</Button></div>}
        </div>
      </div>
      <Drawer open={panel !== null} onOpenChange={(o) => !o && setPanel(null)}>
        {panel === "filters" ? <DrawerContent title="Filters" footer={<Button className="rounded-full bg-foreground text-background hover:bg-foreground/85" onClick={() => setPanel(null)}><AnimatedCounter value={`Show ${shown.length}`} /></Button>}><div className="mb-7 sm:hidden"><p className="mb-1.5 font-medium">Sort</p><Select aria-label="Sort" value={sort} onValueChange={setSort} options={SORTS} /></div>{filters}</DrawerContent> : panel === "cart" && (
          <DrawerContent
            title="Cart"
            footer={lines.length > 0 && (
              <div className="w-full">
                {freeShipping && <div className="mb-4"><p className="text-xs text-muted-foreground"><AnimatedCounter value={total >= freeShipping ? "Shipping is free" : `${money(freeShipping - total)} more for free shipping`} /></p><div aria-hidden className="mt-1.5 h-1 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-foreground transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${Math.min(100, (total / freeShipping) * 100)}%` }} /></div></div>}
                <Button className="w-full rounded-full bg-foreground text-background hover:bg-foreground/85" loading={paying} onClick={async () => { setPaying(true); try { await onCheckout(cart); setPanel(null); } finally { setPaying(false); } }}><span className="flex whitespace-pre">Check out, <AnimatedCounter value={money(total)} /></span></Button>
              </div>
            )}
          >
            {lines.length ? (
              <ul className="grid gap-4">
                {lines.map((l) => (
                  <li key={`${l.product}-${l.color}`} className="flex gap-3">
                    <div aria-hidden className="h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-muted [&>*]:size-full [&>*]:object-cover">{l.p.image(l.tone)}</div>
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between gap-3"><p className="truncate font-medium">{l.p.name}</p><p className="tabular-nums"><AnimatedCounter value={money(l.p.price * l.quantity)} /></p></div>
                      <p className="text-xs text-muted-foreground">{l.color}</p>
                      <div className="mt-2 flex items-center">
                        <div role="group" aria-label={`Quantity of ${l.p.name}`} className="flex items-center rounded-lg border border-border">
                          <button type="button" aria-label="One less" onClick={() => add(l.p, l.color, -1)} className={cn("grid size-7 place-items-center rounded-l-lg hover:bg-muted", ring)}><HugeiconsIcon icon={MinusSignIcon} aria-hidden className="size-3" /></button>
                          <span className="w-6 text-center"><AnimatedCounter value={l.quantity} /></span>
                          <button type="button" aria-label="One more" disabled={inCart(l.product) >= l.p.stock} onClick={() => add(l.p, l.color)} className={cn("grid size-7 place-items-center rounded-r-lg hover:bg-muted disabled:opacity-30", ring)}><HugeiconsIcon icon={PlusSignIcon} aria-hidden className="size-3" /></button>
                        </div>
                        <button type="button" aria-label={`Remove ${l.p.name}`} onClick={() => add(l.p, l.color, -l.quantity)} className={cn("ml-auto grid size-7 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground", ring)}><HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-3.5" /></button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            ) : <div className="grid h-full place-content-center justify-items-center gap-1 text-center"><HugeiconsIcon icon={ShoppingBag01Icon} aria-hidden className="size-5 text-muted-foreground" /><p className="mt-2 font-medium">Your cart is empty</p><p className="text-muted-foreground">What you add shows up here.</p></div>}
          </DrawerContent>
        )}
      </Drawer>
    </div>
  );
}
