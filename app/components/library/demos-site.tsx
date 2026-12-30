"use client";

import type { ComponentType } from "react";
import { Database01Icon, Moon02Icon, PaintBoardIcon, SmartPhone01Icon, WifiOff01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { ActivityFeed, type FeedEvent } from "@/components/lambda/activity-feed";
import { AvatarGroup } from "@/components/lambda/avatar-group";
import { BlogGrid } from "@/components/lambda/blog-grid";
import { BrandLogo, type Brand } from "@/components/lambda/brand-logo";
import { Button } from "@/components/lambda/button";
import { ChangelogFeed } from "@/components/lambda/changelog-feed";
import { CheckoutSummary } from "@/components/lambda/checkout-summary";
import { CreditTopUp } from "@/components/lambda/credit-top-up";
import { CtaSection } from "@/components/lambda/cta-section";
import { FaqSection } from "@/components/lambda/faq-section";
import { FeatureGrid } from "@/components/lambda/feature-grid";
import { FeatureVoting, type FeatureIdea } from "@/components/lambda/feature-voting";
import { HeroSection } from "@/components/lambda/hero-section";
import { IssueList } from "@/components/lambda/issue-list";
import { LogoMarquee } from "@/components/lambda/logo-marquee";
import { NewsletterSignup } from "@/components/lambda/newsletter-signup";
import { PlanComparison } from "@/components/lambda/plan-comparison";
import { PricingCalculator } from "@/components/lambda/pricing-calculator";
import { PricingPlans } from "@/components/lambda/pricing-plans";
import { SiteFooter } from "@/components/lambda/site-footer";
import { SiteHeader } from "@/components/lambda/site-header";
import { StatsBand } from "@/components/lambda/stats-band";
import { toast } from "@/components/lambda/toast";
import { SupportWidget, type SupportMessage } from "@/components/lambda/support-widget";
import { ISSUES, PEOPLE } from "@/lib/library/fake";
import { LogoMark } from "@/app/components/layout/LogoComponent";
import { State, wait } from "./demo-kit";
import { COMPANIES, Mark } from "./marks";

const logo = (brand: Brand, mono?: boolean) => <BrandLogo brand={brand} mono={mono} />;
const Name = () => <><LogoMark className="size-6" />Lambda</>;

const EVENTS: FeedEvent[] = [
  { id: "1", day: "Today", time: "11:24", person: "Leo Park", action: "asked for a review on", subject: "Offline mode for saved templates", type: "Issues" },
  { id: "2", day: "Today", time: "10:51", app: { name: "GitHub", logo: logo("github") }, action: "merged", subject: "Keep the last price in memory", type: "Code" },
  { id: "3", day: "Today", time: "9:41", person: "Maya Cole", action: "commented on", subject: "New onboarding illustrations", type: "Comments", quote: "The second one reads better on a small phone. I would keep the first for the store." },
  { id: "4", day: "Yesterday", time: "17:08", app: { name: "Stripe", logo: logo("stripe") }, action: "received a payment from", subject: "Northwind", type: "Payments" },
  { id: "5", day: "Yesterday", time: "14:30", person: "Tom Reed", action: "closed", subject: "Haptics on the tab bar", type: "Issues" },
];
const IDEAS: FeatureIdea[] = [
  { id: "1", title: "Open templates offline", text: "For planes, trains and bad hotels.", votes: 112, voted: true, status: "In progress", voters: ["Tom Reed", "Ana Silva", "Sam Fox"], comments: 14, added: 3 },
  { id: "2", title: "Dark version of receipts", text: "The email is very bright at night.", votes: 64, status: "Planned", voters: ["Leo Park", "Maya Cole"], comments: 6, added: 5 },
  { id: "3", title: "Export a screen to Figma", text: "So designers can start from the real thing.", votes: 41, voters: ["Ines Roy", "Maya Cole"], comments: 9, added: 6 },
  { id: "4", title: "Haptics on the tab bar", text: "A small tap when you change tab.", votes: 38, status: "Shipped", voters: ["Sam Fox"], comments: 1, added: 1 },
];
const HELP = [
  { id: "a1", title: "Restore a purchase", text: "Open the paywall and tap Restore.\n\nUse the same store account as when you paid. The license comes back in a few seconds." },
  { id: "a2", title: "Use a template in my app", text: "Copy the code, paste it in your project, and change the colors in one file." },
  { id: "a3", title: "Get an invoice", text: "Every payment sends one by email. You can also download them in Settings, then Billing." },
];
/** Drawn covers, one idea each. */
const cover = (back: string, front: string, d: string) => <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice"><rect width="320" height="200" fill={back} /><path d={d} fill={front} /></svg>;
const POSTS = [
  { title: "How we cut a cold start in half", text: "Two libraries, one font and a request that could wait. What we removed, and what each one gave back.", href: "#cold-start", category: "Engineering", date: "Dec 12", minutes: 6, author: "Tom Reed", cover: cover("#26324f", "#6f8fe8", "M40 160h28V60H40zM88 160h28V78H88zM136 160h28V96h-28zM184 160h28v-44h-28zM232 160h28v-24h-28z") },
  { title: "Onboarding in three screens", text: "We had nine. Here is how we chose the ones to keep.", href: "#onboarding", category: "Design", date: "Dec 4", minutes: 4, author: "Maya Cole", cover: cover("#f0d9cf", "#c2643b", "M52 40h60a8 8 0 0 1 8 8v104a8 8 0 0 1-8 8H52a8 8 0 0 1-8-8V48a8 8 0 0 1 8-8zM136 52h50v96h-50zM202 64h40v72h-40zM258 76h28v48h-28z") },
  { title: "A paywall that tells the truth", text: "Price first, then the reasons. It also sells more.", href: "#paywall", category: "Design", date: "Nov 27", minutes: 5, author: "Ana Silva", cover: cover("#d5e6dc", "#2f7d5d", "M160 36a64 64 0 1 0 0 128 64 64 0 0 0 0-128zm-10 28h20v46h-20zm0 58h20v18h-20z") },
  { title: "Our first year, in numbers", text: "What we sold, what we refunded, and what we learned.", href: "#year", category: "Company", date: "Nov 18", minutes: 8, author: "Ines Roy", cover: cover("#e4dcf3", "#7a5bbd", "M0 200c60-10 80-90 130-90s60 40 100 20 60-90 90-90v160z") },
];

const Pay = () => <>{(["visa", "mastercard", "apple", "google"] as const).map((b) => <BrandLogo key={b} brand={b} label {...(b === "visa" && { mono: true, className: "text-[#1a1f71] dark:text-white" })} />)}</>;

const DEMOS: Record<string, ComponentType> = {
  "pricing-plans": () => <PricingPlans className="max-w-4xl" onChoose={(id, period) => toast({ title: "Opens the checkout", description: `${id}, paid ${period}` })} plans={[{ id: "free", name: "Free", tagline: "To try it on a real project.", price: { monthly: 0, yearly: 0 }, features: ["12 templates", "One project", "Help from other builders"], action: "Start for free" }, { id: "solo", name: "Solo", tagline: "For people who ship alone.", price: { monthly: 15, yearly: 12 }, features: ["All templates", "Projects without a limit", "New screens every week"], action: "Choose Solo", featured: true }, { id: "team", name: "Team", tagline: "For up to ten people.", price: { monthly: 60, yearly: 48 }, features: ["Everything in Solo", "Shared library", "Answers in under an hour"], action: "Choose Team" }]} />,
  "plan-comparison": () => <PlanComparison className="max-w-3xl" onChoose={(id) => toast({ title: "Opens the checkout", description: id })} plans={[{ id: "free", name: "Free", price: "$0", action: "Start" }, { id: "solo", name: "Solo", price: "$12 per month", action: "Choose", featured: true }, { id: "team", name: "Team", price: "$48 per month", action: "Choose" }]} groups={[{ label: "Library", rows: [{ label: "Templates", values: ["12", "All", "All"] }, { label: "New screens every week", values: [false, true, true] }, { label: "Dark theme", values: [true, true, true] }] }, { label: "Work together", rows: [{ label: "People", values: ["1", "1", "10"] }, { label: "Shared library", hint: "Your own screens, for the whole team", values: [false, false, true] }] }, { label: "Help", rows: [{ label: "Answers", values: ["Community", "One day", "One hour"] }] }]} />,
  "pricing-calculator": () => <PricingCalculator className="max-w-2xl" base={{ label: "Team plan", price: 20 }} action="Start with this plan" onStart={() => toast({ title: "Opens the checkout" })} meters={[{ id: "events", label: "Events per month", steps: [10000, 50000, 100000, 250000, 500000, 1000000, 2000000], included: 50000, tiers: [{ from: 0, price: 0.0002 }, { from: 250000, price: 0.0001 }, { from: 1000000, price: 0.00006 }] }, { id: "seats", label: "People", steps: Array.from({ length: 30 }, (_, i) => i + 1), included: 3, tiers: [{ from: 0, price: 8 }] }]} />,
  "checkout-summary": () => <State of={{ license: 1, seats: 3 }}>{(v, set) => <CheckoutSummary taxRate={0.2} methods={<Pay />} onQuantity={(id, n) => set({ ...v, [id]: n })} onCode={async (c) => { await wait(600); if (c.toUpperCase() !== "HELLO10") throw new Error("This code does not work. Here, try HELLO10."); return 0.1; }} onPay={() => wait(1200).then(() => { toast({ title: "Paid", description: "This is only a preview.", tone: "success" }); })} lines={[{ id: "license", name: "Lifetime license", detail: "All templates, forever", price: 129, quantity: v.license, image: <LogoMark className="size-6" /> }, { id: "seats", name: "Extra seats", detail: "$20.00 each", price: 20, quantity: v.seats, editable: true, image: <img src="/assets/people/leo-park.svg" alt="" /> }]} />}</State>,
  "credit-top-up": () => <State of={{ balance: 1240, auto: false }}>{(v, set) => <CreditTopUp balance={v.balance} perDay={210} packs={[{ credits: 1000, price: 10 }, { credits: 5000, price: 45 }, { credits: 20000, price: 160 }]} card={{ label: "Visa ending in 4242", logo: <BrandLogo brand="visa" mono className="text-[#1a1f71] dark:text-white" /> }} auto={v.auto} autoAt={500} onAutoChange={(auto) => set({ ...v, auto })} onBuy={async (c) => { await wait(1000); set((now) => ({ ...now, balance: now.balance + c })); }} />}</State>,
  "activity-feed": () => <ActivityFeed className="max-w-xl" events={EVENTS} onOpen={(id) => toast({ title: "Opens the page", description: EVENTS.find((e) => e.id === id)?.subject })} />,
  "support-widget": () => (
    <State of={{ list: [] as SupportMessage[], typing: false }}>{(v, set) => (
      <div className="relative h-[520px] w-full max-w-2xl overflow-hidden rounded-xl border border-border bg-background">
        <p className="p-5 text-[13px] text-muted-foreground">Your app is here.</p>
        <SupportWidget defaultOpen team={["Ines Roy", "Tom Reed", "Maya Cole"]} replyTime="Usually under an hour" articles={HELP} messages={v.list} typing={v.typing ? "Ines Roy" : undefined} onSend={(text) => {
          set((now) => ({ list: [...now.list, { id: `${now.list.length}`, from: "me", text, time: "now" }], typing: true }));
          setTimeout(() => set((now) => ({ list: [...now.list, { id: `${now.list.length}`, from: "Ines Roy", text: "Hi, Ines here. I am looking at it now. Which phone do you use?", time: "now" }], typing: false })), 1800);
        }} />
      </div>
    )}</State>
  ),
  "feature-voting": () => <State of={IDEAS}>{(v, set) => <FeatureVoting className="max-w-xl" ideas={v} onVote={(id, on) => set(v.map((i) => (i.id === id ? { ...i, voted: on, votes: i.votes + (on ? 1 : -1) } : i)))} onSuggest={(title) => set([...v, { id: `n${v.length}`, title, text: "Your idea, just added.", votes: 1, voted: true, comments: 0, added: v.length + 10 }])} />}</State>,
  "site-header": () => (
    <div className="h-72 w-full overflow-hidden rounded-xl border border-border bg-background">
      <SiteHeader logo={<Name />} homeHref="#" actions={<><Button variant="ghost" className="max-sm:hidden">Log in</Button><Button>Get started</Button></>} links={[{ label: "Product", href: "#", children: [{ label: "Paywalls", href: "#", text: "Sell inside your app.", icon: <BrandLogo brand="app-store" /> }, { label: "Onboarding", href: "#", text: "The first minute, done well.", icon: <HugeiconsIcon icon={SmartPhone01Icon} /> }, { label: "Themes", href: "#", text: "Your colors, in one file.", icon: <HugeiconsIcon icon={PaintBoardIcon} /> }] }, { label: "Works with", href: "#", children: [{ label: "Expo", href: "#", text: "One command to add a screen.", icon: logo("expo") }, { label: "Supabase", href: "#", text: "Accounts and data.", icon: logo("supabase") }, { label: "Figma", href: "#", text: "The same screens, to draw on.", icon: logo("figma") }] }, { label: "Pricing", href: "#" }, { label: "Blog", href: "#" }]} />
    </div>
  ),
  "hero-section": () => <HeroSection className="[&>div:first-child]:pt-8" note={{ text: "New: templates open offline", href: "#" }} title="Ship the app, not the screens" text="Ready screens for Expo, drawn with care. Copy one, change the colors, and work on what makes your app yours." actions={<><Button size="lg">Browse the screens</Button><Button size="lg" variant="secondary">{logo("github")} See the code</Button></>} hint="Free to try. No card needed." media={<IssueList issues={ISSUES.slice(0, 6)} className="rounded-none border-0" />} />,
  "feature-grid": () => (
    <FeatureGrid className="max-w-4xl" title="Everything after the idea" text="Screens are half of the work. These are the other half." features={[
      { title: "Works with your tools", text: "Accounts, payments and errors are already connected.", wide: true, media: <div className="flex flex-wrap items-center justify-center gap-7 [&>svg]:size-7">{(["expo", "supabase", "stripe", "sentry", "figma", "github"] as const).map((b) => <BrandLogo key={b} brand={b} label />)}</div> },
      { title: "Made for teams", text: "One library, shared by everyone.", media: <AvatarGroup people={PEOPLE.map((name) => ({ name }))} /> },
      { title: "Works offline", text: "Templates open on a plane.", icon: WifiOff01Icon },
      { title: "Dark, for real", text: "Two themes, both chosen by hand.", icon: Moon02Icon },
      { title: "Your data", text: "The code and the database are yours.", icon: Database01Icon },
    ]} />
  ),
  "logo-marquee": () => <LogoMarquee title="Made-up companies that love it" logos={COMPANIES.map((name) => ({ name, logo: <Mark name={name} mono /> }))} />,
  "stats-band": () => <StatsBand className="max-w-4xl" title="A small team, a lot of screens" stats={[{ value: 125, label: "Templates to start from" }, { value: 4800, label: "Apps built with them", source: "Counted in December" }, { value: 0.998, format: { style: "percent", minimumFractionDigits: 1 }, label: "Sessions without a crash" }, { value: 42, label: "Minutes to a first answer" }]} />,
  "faq-section": () => <FaqSection className="max-w-4xl" text={<>Not here? <a href="#">Write to us</a>, a person answers.</>} groups={[{ label: "Buying", items: [{ title: "Can I pay once?", content: "Yes. The lifetime license is one payment, and new templates are included." }, { title: "Can I get a refund?", content: "For 14 days, without a question." }, { title: "Do you make invoices?", content: "Every payment sends one, with your company details." }] }, { label: "Using", items: [{ title: "Does it work on Android?", content: "Yes, every screen is tested on both." }, { title: "Can I use it for a client?", content: "Yes, for as many clients as you want." }] }]} />,
  "changelog-feed": () => <ChangelogFeed className="max-w-3xl" entries={[{ version: "2.4", date: "Dec 18", title: "Templates open offline", text: "Save one, then open it on a plane. Changes are sent when the network is back.", changes: [{ type: "New", text: "Offline library, up to 200 templates" }, { type: "Better", text: "The app opens in 0.9 seconds, from 1.9" }, { type: "Fixed", text: "The paywall no longer flashes before prices load" }] }, { version: "2.3", date: "Nov 26", title: "Receipts in your language", text: "Emails and invoices now follow the language of the customer.", changes: [{ type: "New", text: "Nine languages for receipts" }, { type: "Fixed", text: "The keyboard no longer covers the reply field" }] }]} />,
  "blog-grid": () => <BlogGrid className="max-w-4xl" posts={POSTS} />,
  "newsletter-signup": () => <NewsletterSignup className="max-w-3xl" title="One letter a month" text="What we built, what we removed, and one screen to copy." note="No ads. Leave with one click." onSubmit={() => wait(900)} />,
  "cta-section": () => <CtaSection className="max-w-4xl" title="Your next app starts with one screen" text="Pick it, copy it, change it. It takes a minute." actions={<><Button size="lg">Get started</Button><Button size="lg" variant="secondary">See the prices</Button></>} media={<IssueList issues={ISSUES.slice(0, 6)} className="rounded-none border-0" />} />,
  "site-footer": () => <SiteFooter logo={<Name />} text="Screens for Expo, ready to copy." columns={[{ label: "Product", links: ["Templates", "Components", "Pricing", "Changelog"].map((l) => ({ label: l, href: "#" })) }, { label: "Learn", links: ["Docs", "Blog", "Help"].map((l) => ({ label: l, href: "#" })) }, { label: "Company", links: ["About", "Terms", "Privacy"].map((l) => ({ label: l, href: "#" })) }]} social={[{ label: "GitHub", href: "#", logo: logo("github", true) }, { label: "X", href: "#", logo: logo("x", true) }, { label: "Discord", href: "#", logo: logo("discord", true) }, { label: "YouTube", href: "#", logo: logo("youtube", true) }]} legal="© 2026 Lambda" status={{ label: "Everything works", href: "#", ok: true }} />,
};

export default function SiteDemo({ slug }: { slug: string }) {
  const Item = DEMOS[slug];
  return Item ? <Item /> : null;
}
