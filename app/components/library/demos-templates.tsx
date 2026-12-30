"use client";

import type { ComponentType } from "react";
import { Cadence, type CadenceIssue, type CadenceNotice } from "@/components/lambda/cadence";
import { Harbor, type HarborOrder, type HarborProduct } from "@/components/lambda/harbor";
import { Relay, type RelayConversation } from "@/components/lambda/relay";
import { HugeiconsIcon } from "@hugeicons/react";
import { BubbleChatIcon, Store01Icon } from "@hugeicons/core-free-icons";
import { ART } from "./shop-art";

/* Cadence */
const T = (id: string, title: string, status: CadenceIssue["status"], priority: CadenceIssue["priority"], assignee: string | undefined, labels: string[], estimate?: number): CadenceIssue => ({ id, title, status, priority, assignee, labels, estimate, description: "", created: 0, events: [{ who: assignee ?? "Ana Silva", text: "created the issue", when: "3 days ago" }] });
const ISSUES: CadenceIssue[] = [
  { ...T("MOB-142", "Offline sync drops edits made in airplane mode", "In progress", 1, "Leo Park", ["Bug", "Sync"], 5), description: "Edits made offline are lost when the app is killed before it reconnects.\n\nSteps: turn on airplane mode, edit a note, force quit, reconnect.", events: [{ who: "Maya Cole", text: "created the issue", when: "2 days ago" }, { who: "Leo Park", text: "moved to In progress", when: "yesterday" }, { who: "Maya Cole", text: "Seen on iOS 18 and Android 15. Happens 1 in 5 times for me.", when: "yesterday", comment: true }] },
  T("MOB-139", "Widget shows yesterday's tasks after midnight", "In review", 2, "Kenji Mori", ["Bug"], 2),
  T("MOB-145", "Haptics on swipe to archive", "In progress", 3, "Ana Silva", ["Polish"], 1),
  T("MOB-147", "Empty state for the search screen", "Todo", 3, "Ana Silva", ["Design"], 2),
  T("MOB-148", "Paywall copy test, variant B", "Todo", 2, "Maya Cole", ["Growth"], 3),
  T("MOB-150", "Crash when sharing a photo larger than 20 MB", "Todo", 1, "Priya Nair", ["Bug"], 3),
  T("MOB-131", "Dark mode for onboarding", "Backlog", 4, undefined, ["Design"]),
  T("MOB-128", "Rewrite settings in the new design system", "Backlog", 0, undefined, ["Polish"], 8),
  T("MOB-120", "Ship 2.4 to the App Store", "Done", 2, "Ana Silva", ["Release"], 1),
  T("MOB-118", "Push notifications for mentions", "Done", 3, "Leo Park", ["Sync"], 5),
  T("MOB-112", "Old onboarding carousel", "Canceled", 4, undefined, ["Design"]),
];
const NOTICES: CadenceNotice[] = [
  { id: "n1", issue: "MOB-142", who: "Maya Cole", text: "commented", when: "12m" },
  { id: "n2", issue: "MOB-150", who: "Priya Nair", text: "assigned you as reviewer", when: "1h" },
  { id: "n3", issue: "MOB-139", who: "Kenji Mori", text: "moved to In review", when: "3h" },
  { id: "n4", issue: "MOB-120", who: "Leo Park", text: "closed the issue", when: "Yesterday", read: true },
];
function CadenceDemo() {
  return <Cadence projects={[{ id: "p1", name: "Offline mode", lead: "Leo Park", progress: 68, target: "Jan 15" }, { id: "p2", name: "Onboarding 2.0", lead: "Maya Cole", progress: 41, target: "Jan 30" }, { id: "p3", name: "Widgets", lead: "Priya Nair", progress: 88, target: "Dec 31" }, { id: "p4", name: "Paywall tests", lead: "Kenji Mori", progress: 22, target: "Feb 12" }]} className="h-[100dvh]" team="Mobile" prefix="MOB" me="Ana Silva" people={["Ana Silva", "Leo Park", "Maya Cole", "Priya Nair", "Kenji Mori"]} issues={ISSUES} notices={NOTICES} labels={{ Bug: "#ef4444", Sync: "#0ea5e9", Polish: "#a855f7", Design: "#ec4899", Growth: "#22c55e", Release: "#f59e0b" }} cycle={{ name: "Cycle 24", start: "Dec 15", end: "Dec 29", days: 14, scope: [22, 22, 24, 24, 25, 27, 27, 28, 28], done: [0, 2, 3, 6, 8, 9, 12, 14, 15] }} />;
}


/* Relay */
const RELAY: RelayConversation[] = [
  { id: "launch", name: "launch-week", kind: "channel", topic: "Everything for the January launch", members: ["Ana Silva", "Maya Cole", "Leo Park", "Ines Roy", "Tom Reed", "Sam Fox"], unread: 0, messages: [
    { id: "l1", author: "Maya Cole", day: "Yesterday", time: "4:12 PM", text: "Teaser is uploaded in Launch week. 38 seconds, no voice over.", reactions: [{ emoji: "🎉", by: ["Leo Park", "Ines Roy", "Tom Reed"] }] },
    { id: "l2", author: "Leo Park", day: "Yesterday", time: "4:20 PM", text: "Looks great. Can we add the price at the end?", replies: [
      { id: "l2a", author: "Maya Cole", day: "Yesterday", time: "4:25 PM", text: "Yes, I will cut a second version." },
      { id: "l2b", author: "Ines Roy", day: "Yesterday", time: "4:31 PM", text: "Use the dark frame from the deck, it reads better." },
    ] },
    { id: "l3", author: "Tom Reed", day: "Today", time: "9:02 AM", text: "Sync fix is merged. Offline beta build goes out at noon." },
    { id: "l4", author: "Tom Reed", day: "Today", time: "9:03 AM", text: "@Ana can you pick the last 20 beta drivers?", reactions: [{ emoji: "👀", by: ["Maya Cole"] }] },
    { id: "l5", author: "Sam Fox", day: "Today", time: "9:40 AM", text: "Press list is at 42 names. Sending the embargo note Thursday." },
  ] },
  { id: "design", name: "design", kind: "channel", topic: "Crits on Thursdays at 10", members: ["Ana Silva", "Ines Roy", "Maya Cole", "Leo Park"], unread: 2, messages: [
    { id: "d1", author: "Ines Roy", day: "Today", time: "8:30 AM", text: "New receipt layout is in Figma. Dark version too." },
    { id: "d2", author: "Leo Park", day: "Today", time: "8:52 AM", text: "Love the totals row. Is the logo too small on phones?" },
  ] },
  { id: "random", name: "random", kind: "channel", members: ["Ana Silva", "Sam Fox", "Tom Reed", "Leo Park"], messages: [
    { id: "x1", author: "Sam Fox", day: "Today", time: "8:05 AM", text: "Who took the good coffee beans?", reactions: [{ emoji: "😅", by: ["Tom Reed"] }] },
  ] },
  { id: "dm-maya", name: "Maya Cole", kind: "dm", members: ["Ana Silva", "Maya Cole"], unread: 1, messages: [
    { id: "dm1", author: "Maya Cole", day: "Today", time: "9:44 AM", text: "Do you have 10 minutes before the review?" },
  ] },
  { id: "dm-leo", name: "Leo Park", kind: "dm", members: ["Ana Silva", "Leo Park"], messages: [
    { id: "dm2", author: "Leo Park", day: "Yesterday", time: "6:10 PM", text: "Sent you the hiring plan, no rush." },
  ] },
];
function RelayDemo() {
  return <Relay workspace={{ name: "Northwind", logo: <span className="grid size-7 place-items-center rounded-lg bg-[#7c78e0] text-white"><HugeiconsIcon icon={BubbleChatIcon} aria-hidden className="size-4" /></span> }} me="Ana Silva" conversations={RELAY}
    presence={{ "Ana Silva": "online", "Maya Cole": "online", "Leo Park": "online", "Ines Roy": "away", "Tom Reed": "online", "Sam Fox": "offline" }} />;
}

/* Harbor */
const product = (id: string, name: string, price: number, stock: number, color: string, seed: number): HarborProduct => ({ id, name, price, stock, active: true, image: ART[id](color), sales: Array.from({ length: 14 }, (_, i) => Math.round(6 + 4 * Math.sin(i / 2 + seed) + i * 0.3)) });
const GOODS: HarborProduct[] = [
  product("lamp", "Dune lamp", 128, 14, "#c7795b", 0.2), product("chair", "Nook chair", 390, 4, "#6f7d5c", 1.1), product("vase", "Tall vase", 64, 23, "#7fa3c4", 2),
  product("mug", "Morning mug", 22, 60, "#d9c4a3", 0.7), product("clock", "Quiet clock", 89, 2, "#2f3640", 3.1), product("blanket", "Wool blanket", 140, 11, "#a86a72", 1.6),
  product("bowl", "Salad bowl", 48, 0, "#c99b5d", 2.6), product("planter", "Low planter", 36, 31, "#8d8f7a", 0.4),
];
const BUYERS: [string, string][] = [["Nora Blum", "Berlin"], ["Omar Haddad", "Lyon"], ["Priya Nair", "London"], ["Jonas Weber", "Zurich"], ["Chloe Martin", "Paris"], ["Kenji Mori", "Osaka"], ["Lucia Ferri", "Milan"], ["Daniel Okoye", "Lagos"], ["Eva Lindqvist", "Malmo"]];
const LINES = [[["lamp", 1], ["mug", 2]], [["chair", 1]], [["vase", 2]], [["blanket", 1], ["mug", 4]], [["clock", 1]], [["planter", 3]], [["lamp", 2]], [["bowl", 1], ["vase", 1]], [["mug", 6]], [["chair", 2], ["blanket", 1]], [["vase", 1], ["planter", 1]], [["lamp", 1]]] as [string, number][][];
const ORDERS: HarborOrder[] = LINES.map((lines, i) => {
  const [customer, city] = BUYERS[(i * 4) % BUYERS.length];
  const status = i < 5 ? "Unfulfilled" : i === 9 ? "Refunded" : "Fulfilled";
  const date = `Dec ${21 - Math.floor(i / 2)}, ${9 + (i % 8)}:${String((i * 17) % 60).padStart(2, "0")}`;
  return { id: `o${i}`, number: 1048 - i, customer, city, date, status, lines: lines.map(([product, quantity]) => ({ product, quantity })),
    events: [...(status === "Refunded" ? [{ text: "Refunded. The parcel came back damaged.", when: "Dec 18" }] : []), ...(status !== "Unfulfilled" ? [{ text: "Fulfilled. Tracking sent.", when: date }] : []), { text: "Paid by card.", when: date }, { text: `Order placed from ${city}.`, when: date }] };
});
const REVENUE = { labels: Array.from({ length: 30 }, (_, i) => { const d = new Date(2026, 10, 22 + i); return d.toLocaleDateString("en-US", { month: "short", day: "numeric" }); }), current: Array.from({ length: 30 }, (_, i) => Math.round(1800 + i * 28 + 420 * Math.sin(i / 2.3) + 200 * Math.sin(i * 1.7))), previous: Array.from({ length: 30 }, (_, i) => Math.round(1600 + i * 12 + 380 * Math.sin(i / 2.3 + 1))) };
function HarborDemo() {
  return <Harbor store={{ name: "Harbor Home", logo: <span className="grid size-7 place-items-center rounded-lg bg-[#c7795b] text-white"><HugeiconsIcon icon={Store01Icon} aria-hidden className="size-4" /></span> }} me="Ana Silva" orders={ORDERS} products={GOODS} revenue={REVENUE} visits={41200} />;
}


const DEMOS: Record<string, ComponentType> = {
  relay: RelayDemo,
  harbor: HarborDemo,
  cadence: CadenceDemo,
};

export default function TemplateDemo({ slug }: { slug: string }) {
  const Preview = DEMOS[slug];
  return Preview ? <div className="min-h-screen bg-muted/30 p-0 sm:p-4 [&>*]:h-[calc(100dvh-2rem)] max-sm:[&>*]:h-[100dvh] max-sm:[&>*]:rounded-none"><Preview /></div> : null;
}
