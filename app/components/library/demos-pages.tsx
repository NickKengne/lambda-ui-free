"use client";

import type { ComponentType } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Globe02Icon, Link01Icon, CreditCardIcon, DeliveryReturn01Icon, DeliveryTruck01Icon, GithubIcon, InboxIcon, Invoice01Icon, PaintBoardIcon, Rocket01Icon, SmartPhone01Icon, SparklesIcon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { BrandLogo, type Brand } from "@/components/lambda/brand-logo";
import { Button } from "@/components/lambda/button";
import { CrmContacts, type CrmDeal, type CrmEvent, type CrmPerson, type CrmTask } from "@/components/lambda/crm-contacts";
import { DocsSite } from "@/components/lambda/docs-site";
import type { CalendarEvent, CalendarSource } from "@/components/lambda/event-dialog";
import { GanttTimeline } from "@/components/lambda/gantt-timeline";
import { HelpCenter, type HelpArticle } from "@/components/lambda/help-center";
import { InboxTriage, type Mail } from "@/components/lambda/inbox-triage";
import { InvoiceStudio } from "@/components/lambda/invoice-studio";
import { KanbanBoard, type BoardCard } from "@/components/lambda/kanban-board";
import { MetricsDashboard, type MetricsGoal, type MetricsView } from "@/components/lambda/metrics-dashboard";
import { MonthCalendar } from "@/components/lambda/month-calendar";
import { addDays, toDate, write } from "@/components/lambda/page-kit";
import { ProductDetail } from "@/components/lambda/product-detail";
import { ProductListing, type ShopProduct } from "@/components/lambda/product-listing";
import { RevenueDashboard, type RevenueMonth } from "@/components/lambda/revenue-dashboard";
import { SupportConversation, type SupportCase } from "@/components/lambda/support-conversation";
import { TeamDirectory, type Teammate } from "@/components/lambda/team-directory";
import { toast } from "@/components/lambda/toast";
import { WeekCalendar } from "@/components/lambda/week-calendar";
import { LABELS } from "@/lib/library/fake";
import { wait } from "./demo-kit";
import { Mark } from "./marks";
import { ART, LAMP_VIEWS } from "./shop-art";
import { LogoMark } from "@/app/components/layout/LogoComponent";
import { DOCS } from "./docs-content";

const TODAY = "2026-12-21";
const FULL = "min-h-0 h-[100dvh]";
const logo = (brand: Brand) => <BrandLogo brand={brand} />;
const icon = (i: typeof InboxIcon) => <HugeiconsIcon icon={i} aria-hidden />;
const company = (name: string) => ({ name, logo: <Mark name={name} /> });

const label = (value: string) => { const l = LABELS.find((x) => x.value === value)!; return { name: l.label, color: l.color }; };
const cover = (a: string, b: string, c: string) => <svg viewBox="0 0 270 96" preserveAspectRatio="xMidYMid slice"><rect width="270" height="96" fill={a} /><circle cx="74" cy="104" r="62" fill={b} /><circle cx="196" cy="30" r="34" fill={c} /><path d="M120 96c10-40 60-60 150-52v52z" fill={b} opacity=".55" /></svg>;
const CARDS: BoardCard[] = [
  { id: "c1", column: "todo", title: "Swipe to archive in the inbox", label: label("feature"), person: "Sam Fox", due: "Dec 29" },
  { id: "c2", column: "todo", title: "Explain how to restore a purchase", label: label("docs"), person: "Ines Roy", comments: 2 },
  { id: "c3", column: "todo", title: "Keyboard covers the reply field on small phones", label: label("bug"), person: "Sam Fox", due: "Dec 19", late: true, comments: 4 },
  { id: "c4", column: "todo", title: "Say what changed when an update is needed", label: label("feature") },
  { id: "c5", column: "progress", title: "Offline mode for saved templates", label: label("feature"), person: "Leo Park", due: "Jan 9", steps: [5, 8], comments: 7 },
  { id: "c6", column: "progress", title: "Paywall flashes before prices load", label: label("bug"), person: "Ana Silva", due: "Dec 22", steps: [2, 3], comments: 3 },
  { id: "c7", column: "review", title: "New onboarding illustrations", label: label("design"), person: "Maya Cole", steps: [6, 6], comments: 9, cover: cover("#e9e6fb", "#8f86e0", "#f3b562") },
  { id: "c8", column: "review", title: "Cut cold start below one second", label: label("performance"), person: "Tom Reed", due: "Dec 23", steps: [3, 4] },
  { id: "c9", column: "done", title: "Haptics on the tab bar", label: label("design"), person: "Maya Cole", comments: 1 },
  { id: "c10", column: "done", title: "Receipts in the customer's language", label: label("feature"), person: "Leo Park", steps: [12, 12] },
];

const DAYS = Array.from({ length: 56 }, (_, i) => addDays(TODAY, i - 55));
/** Grows slowly, breathes during the week, and rests on Saturday and Sunday. */
const series = (level: number, growth: number, seed: number) => DAYS.map((d, i) => {
  const weekend = [0, 6].includes(toDate(d).getDay()) ? 0.62 : 1;
  return Math.round(level * weekend * (1 + (growth * i) / 55) * (1 + 0.09 * Math.sin(i * 1.9 + seed) + 0.05 * Math.sin(i * 0.7 + seed * 3)));
});

const flow = (id: string, text: string, amount: number, accounts: [string, number][]) => ({ id, label: text, amount, accounts: accounts.map(([name, value]) => ({ ...company(name), amount: value })) });
const MONTHS: RevenueMonth[] = [
  { id: "2026-09", label: "September 2026", start: 31200, customers: 402, moves: [flow("new", "New", 3900, [["Quarry", 1290], ["Lumen", 860]]), flow("more", "Upgrades", 1450, [["Northwind", 740]]), flow("less", "Downgrades", -520, [["Tidewater", -310]]), flow("lost", "Lost", -1180, [["Osprey", -480]])] },
  { id: "2026-10", label: "October 2026", start: 34850, customers: 437, moves: [flow("new", "New", 4260, [["Brightside", 1290], ["Halcyon Labs", 980]]), flow("more", "Upgrades", 1720, [["Quarry", 860]]), flow("less", "Downgrades", -410, [["Lumen", -260]]), flow("lost", "Lost", -1460, [["Tidewater", -640]])] },
  { id: "2026-11", label: "November 2026", start: 38960, customers: 469, moves: [flow("new", "New", 3840, [["Osprey", 1100], ["Fernhill", 720]]), flow("more", "Upgrades", 2280, [["Halcyon Labs", 1290], ["Northwind", 430]]), flow("less", "Downgrades", -640, [["Quarry", -430]]), flow("lost", "Lost", -1220, [["Brightside", -520]])] },
  { id: "2026-12", label: "December 2026", start: 43220, customers: 511, moves: [flow("new", "New", 5130, [["Tidewater", 1720], ["Brightside", 1290], ["Lumen", 860]]), flow("more", "Upgrades", 2460, [["Fernhill", 1290], ["Osprey", 640]]), flow("less", "Downgrades", -380, [["Northwind", -210]]), flow("lost", "Lost", -1310, [["Quarry", -860]])] },
];

const MAILS: Mail[] = [
  { id: "m1", split: "Important", from: "Nora Blum", address: "nora@northwind.example", subject: "Contract for the new year", time: "10:12", unread: true, attachments: ["Northwind-2027.pdf"], body: ["Hi Ana, legal has read the contract and we are happy with it. One question before we sign.", "Can the price stay the same if we add twenty seats in March? We know the number already, but the budget only opens in the new quarter.", "If yes, I can have it signed before the holidays.", "Nora"] },
  { id: "m2", split: "Important", from: "Leo Park", address: "leo@lambda.example", subject: "Offline mode is ready to try", time: "9:41", unread: true, body: ["The build with offline mode is on your phone if you update the app.", "Turn on airplane mode, open a saved template and edit it. Everything should sync when you are back. What I am less sure about is the message we show when two people changed the same screen.", "Could you tell me if it is clear? Two minutes is enough."] },
  { id: "m3", split: "Important", from: "Priya Nair", address: "priya@halcyon.example", subject: "Re: Onboarding numbers", time: "8:55", body: ["Thank you for the call yesterday. I shared the numbers with the team and they want to go further.", "We would like to test the shorter version with half of our new users, starting on January 5. Is that enough time on your side?", "Priya"] },
  { id: "m4", split: "Important", from: "Tom Reed", address: "tom@lambda.example", subject: "Cold start is at 0.9 seconds", time: "Yesterday", body: ["We are under one second on every phone we test, even the old ones.", "Most of the gain comes from loading the fonts later. I wrote down what we did so the web team can try the same thing.", "I will merge it tomorrow unless you see a problem."] },
  { id: "m5", split: "Apps", from: "GitHub", address: "notifications@github.example", logo: logo("github"), subject: "Maya asked you to review 3 screens", time: "10:02", unread: true, body: ["Maya Cole wants your review on “New onboarding illustrations”.", "12 files changed. All checks have passed."] },
  { id: "m6", split: "Apps", from: "Stripe", address: "receipts@stripe.example", logo: logo("stripe"), subject: "Your payout of $4,218.40 is on its way", time: "7:30", body: ["A payout of $4,218.40 should reach your bank on December 23.", "It covers 38 payments received from December 14 to December 20."] },
  { id: "m7", split: "Apps", from: "Sentry", address: "alerts@sentry.example", logo: logo("sentry"), subject: "Fixed: prices were missing on the paywall", time: "Yesterday", body: ["This error has not come back since version 2.4.1.", "It touched 214 people between December 17 and December 19."] },
  { id: "m8", split: "Newsletters", from: "Figma", address: "news@figma.example", logo: logo("figma"), subject: "What is new for design systems", time: "Yesterday", unread: true, body: ["A short tour of this month: variables in more places, faster libraries, and three files to learn from."] },
  { id: "m9", split: "Newsletters", from: "Expo", address: "changelog@expo.example", logo: logo("expo"), subject: "The December changelog", time: "Dec 18", body: ["Faster builds, a simpler way to test updates, and a long list of small fixes sent by the community."] },
];

const CASES: SupportCase[] = [
  {
    id: "s1", assignee: "Ana Silva", customer: "Jonas Weber", company: company("Tidewater"), subject: "Charged twice for December", channel: { name: "Gmail", logo: logo("gmail") }, waiting: "42m", urgent: true,
    messages: [
      { id: "1", kind: "customer", name: "Jonas Weber", time: "9:58", text: "Hello, I see two payments of $129 on my card for December. We only have one account. Can you look at it?" },
      { id: "2", kind: "note", name: "Tom Reed", time: "10:06", text: "The card was refused once, then he paid by hand while our retry went through. Both are real, so one has to be refunded." },
      { id: "3", kind: "customer", name: "Jonas Weber", time: "10:20", text: "I also need a correct invoice for our accountant, before Wednesday if possible." },
    ],
    facts: [{ label: "Plan", value: "Team, 12 seats" }, { label: "Pays", value: "$129 a month" }, { label: "Customer since", value: "Mar 2025" }, { label: "Local time", value: "11:40 AM" }],
    history: [{ title: "How to change the invoice address", date: "Solved on Oct 3" }, { title: "Add a second admin", date: "Solved on Jun 12" }],
  },
  {
    id: "s2", assignee: "Leo Park", customer: "Chloe Martin", company: company("Lumen"), subject: "Our logo looks blurry on Android", channel: { name: "Slack", logo: logo("slack") }, waiting: "1h",
    messages: [
      { id: "1", kind: "customer", name: "Chloe Martin", time: "9:32", text: "The logo is sharp on iPhone, but blurry on a Pixel. We sent a PNG of 200 by 60." },
      { id: "2", kind: "team", name: "Ana Silva", time: "9:40", text: "Thank you Chloe. Some Android screens need a picture three times bigger. Do you have the same logo as an SVG?" },
      { id: "3", kind: "customer", name: "Chloe Martin", time: "9:51", text: "Yes, our designer has one. Where should I put it?" },
    ],
    facts: [{ label: "Plan", value: "Pro" }, { label: "Pays", value: "$49 a month" }, { label: "Customer since", value: "Aug 2026" }, { label: "Local time", value: "11:40 AM" }],
  },
  {
    id: "s3", assignee: "Ana Silva", customer: "Kenji Mori", company: company("Quarry"), subject: "Can two people edit the same screen?", channel: { name: "Intercom", logo: logo("intercom") }, waiting: "2h",
    messages: [{ id: "1", kind: "customer", name: "Kenji Mori", time: "8:47", text: "We are three designers. If two of us open the same template, does the last one to save win?" }],
    facts: [{ label: "Plan", value: "Free trial" }, { label: "Trial ends", value: "Jan 2" }, { label: "Local time", value: "7:40 PM" }],
  },
  {
    id: "s4", customer: "Lucia Ferri", company: company("Fernhill"), subject: "Move our account to another region", channel: { name: "Gmail", logo: logo("gmail") }, waiting: "3h",
    messages: [{ id: "1", kind: "customer", name: "Lucia Ferri", time: "7:52", text: "Our customers are in Europe and we would like our data to stay there. Is it possible to move an existing account?" }],
    facts: [{ label: "Plan", value: "Business, 40 seats" }, { label: "Pays", value: "$1,290 a month" }, { label: "Customer since", value: "Nov 2024" }, { label: "Local time", value: "11:40 AM" }],
    history: [{ title: "Sign in with Google for the whole team", date: "Solved on Sep 18" }],
  },
  {
    id: "s5", assignee: "Maya Cole", customer: "Marco Costa", company: company("Osprey"), subject: "A thank you, and one idea", channel: { name: "Discord", logo: logo("discord") }, waiting: "5h",
    messages: [{ id: "1", kind: "customer", name: "Marco Costa", time: "6:14", text: "We shipped in nine days, thank you! One idea: a dark version of the empty states would save us an evening." }],
    facts: [{ label: "Plan", value: "Pro" }, { label: "Pays", value: "$49 a month" }, { label: "Customer since", value: "Dec 2026" }],
  },
  {
    id: "s6", customer: "Eva Lindqvist", company: company("Halcyon Labs"), subject: "Reset a lost second factor", channel: { name: "Gmail", logo: logo("gmail") }, waiting: "Dec 19", solved: true,
    messages: [{ id: "1", kind: "customer", name: "Eva Lindqvist", time: "Dec 19", text: "I changed phones and lost my codes." }, { id: "2", kind: "team", name: "Ines Roy", time: "Dec 19", text: "We checked that it is you and removed the old phone. You can add the new one in Settings, then Security." }],
    facts: [{ label: "Plan", value: "Business, 25 seats" }, { label: "Customer since", value: "May 2025" }],
  },
];

const article = (id: string, title: string, text: string, minutes: number, sections: [string, string[]][]): HelpArticle => ({ id, title, text, minutes, sections: sections.map(([t, body]) => ({ title: t, text: body.map((b) => <p key={b}>{b}</p>) })) });
const TOPICS = [
  { id: "start", title: "First steps", text: "From the install to your first screen.", icon: Rocket01Icon, articles: [
    article("install", "Add your first screen", "Pick a screen, copy it into your project, and see it on your phone in a few minutes.", 3, [["Before you start", ["You need an Expo project that opens on your phone. A new one is fine.", "If you do not have one yet, create it first and open it once, so you know that everything works."]], ["Copy the screen", ["Open the screen you like and choose Copy command. Paste it in the terminal, inside your project.", "The files land in a folder of their own. Nothing you wrote is changed."]], ["See it on your phone", ["Import the screen where you want it, save, and look at your phone. It shows up without a restart.", "If it stays white, read the first line of the message in the terminal: a package is often missing."]]]),
    article("theme", "Use your own colors", "Change one file and every screen follows, in light and in dark.", 2, [["Where the colors live", ["All colors come from one theme file. Screens never choose a color by themselves."]], ["Change them", ["Replace the accent color first, and look at a button in both modes.", "Then change the background and the text if your brand needs it. Keep them far apart so everybody can read."]]]),
    article("update", "Update a screen you changed", "Get our fixes without losing your own work.", 4, [["Look before you update", ["Save your work first, so you can always go back. The command shows what would change before it writes anything."]], ["Keep your changes", ["Accept the changes you want, one by one. What you refuse stays as you wrote it."]]]),
  ] },
  { id: "billing", title: "Plans and invoices", text: "Payments, receipts and refunds.", icon: CreditCardIcon, articles: [
    article("refund", "Ask for a refund", "You have fourteen days to change your mind.", 2, [["What we refund", ["Any first purchase, within fourteen days. You do not have to give a reason."]], ["How to ask", ["Write to us with the email of your account. The money is back on your card in five to ten days."]]]),
    article("invoice", "Get an invoice with your company name", "Add your company once, and it appears on every invoice.", 1, [["Add your company", ["Open Settings, then Billing, and fill in the name and the address."]], ["Older invoices", ["Invoices already sent are not changed by themselves. Write to us and we will make a new one."]]]),
  ] },
  { id: "phone", title: "On the phone", text: "iPhone, Android and the stores.", icon: SmartPhone01Icon, articles: [
    article("stores", "Send your app to the stores", "What Apple and Google look at, and how to be ready.", 6, [["Prepare the pages", ["You need a name, a short text, five pictures and a page about privacy."]], ["Send it", ["Send a test version to a few people first. When they have no more remarks, send the same version to the stores."]], ["If it is refused", ["Read the message slowly: it says which rule and which screen. Most apps are accepted the second time."]]]),
    article("purchases", "Restore a purchase", "For people who changed phones or installed the app again.", 2, [["On the paywall", ["The Restore button is at the bottom. It asks the store what was already paid."]], ["Nothing comes back", ["Check that the phone uses the same store account as the one that paid."]]]),
    article("old-phones", "Which phones work", "Every iPhone and Android phone of the last six years.", 1, [["The short answer", ["If the phone still gets updates, the screens work on it."]], ["Old phones", ["Animations are lighter on slow phones, so the app stays pleasant."]]]),
  ] },
  { id: "design", title: "Design files", text: "Figma, fonts and icons.", icon: PaintBoardIcon, articles: [article("figma", "Open the screens in Figma", "The same screens, ready to be changed by a designer.", 2, [["Get the file", ["Your account page has a link to the Figma file. Duplicate it to your own team."]], ["Keep both in step", ["Names are the same in Figma and in the code, so a designer and a developer always talk about the same thing."]]])] },
  { id: "account", title: "Account and team", text: "Seats, access and security.", icon: UserGroupIcon, articles: [article("seats", "Invite your team", "Each person gets their own access.", 1, [["Send the invitations", ["Open Settings, then Members, and paste the emails. You can paste many at once."]], ["Remove someone", ["The seat is free at once, and you can give it to another person."]]]), article("factor", "Turn on a second step at login", "A code from your phone, on top of the password.", 2, [["Turn it on", ["Open Settings, then Security, and scan the code with your phone."]], ["Keep the backup codes", ["Print them or save them somewhere safe. They open the account if the phone is lost."]]])] },
  { id: "ai", title: "With an assistant", text: "Let Claude or another one do the typing.", icon: SparklesIcon, articles: [article("prompt", "Give our docs to your assistant", "It writes better code when it reads the right page.", 2, [["Copy the page", ["Every page of the docs has a Copy page button. Paste it before your question."]], ["Ask for one thing", ["Ask for one screen at a time, and say what should not change."]]])] },
];

const CALENDARS: CalendarSource[] = [{ id: "work", label: "Work", color: "#5b63d3" }, { id: "customers", label: "Customers", color: "#2f8f6b" }, { id: "personal", label: "Personal", color: "#d98a1f" }, { id: "away", label: "Time off", color: "#b8476f" }];
const at = (h: number, m = 0) => h * 60 + m;
const event = (id: string, calendar: string, day: string, title: string, start?: number, end?: number, more?: Partial<CalendarEvent>): CalendarEvent => ({ id, calendar, day, title, start, end, ...more });
const EVENTS: CalendarEvent[] = [
  event("w1", "work", "2026-12-21", "Plan the week", at(9), at(9, 45), { place: "Room 2", people: ["Ana Silva", "Leo Park", "Tom Reed"] }),
  event("w2", "customers", "2026-12-21", "Northwind, contract", at(11), at(12), { place: "Google Meet", people: ["Ana Silva", "Nora Blum"] }),
  event("w3", "work", "2026-12-21", "Paywall fix", at(14), at(16)),
  event("w4", "work", "2026-12-21", "Coffee with Maya", at(15), at(15, 30)),
  event("w5", "work", "2026-12-22", "Design review", at(10), at(11, 30), { place: "Room 1", people: ["Maya Cole", "Ana Silva", "Sam Fox"] }),
  event("w6", "customers", "2026-12-22", "Halcyon, test results", at(10, 30), at(11, 30), { place: "Google Meet" }),
  event("w7", "personal", "2026-12-22", "Climbing", at(18), at(19, 30)),
  event("w8", "work", "2026-12-23", "Release 2.5", at(9, 30), at(10, 30), { people: ["Tom Reed", "Leo Park"] }),
  event("w9", "work", "2026-12-23", "End of year lunch", at(12), at(14), { place: "Chez Paul" }),
  event("w10", "personal", "2026-12-24", "Pick up the cake", at(10), at(10, 30)),
  event("w11", "away", "2026-12-24", "Holidays", undefined, undefined, { until: "2027-01-02" }),
  event("w12", "customers", "2026-12-24", "Offices closed", undefined, undefined, { until: "2026-12-25" }),
  event("a1", "work", "2026-12-01", "Plan December", at(9), at(10)), event("a2", "customers", "2026-12-02", "Fernhill, first call", at(14), at(15)), event("a3", "personal", "2026-12-04", "Dentist", at(8, 30), at(9)),
  event("a4", "work", "2026-12-07", "Team offsite", undefined, undefined, { until: "2026-12-09", place: "Lisbon" }), event("a5", "work", "2026-12-08", "Workshop on onboarding", at(10), at(12)), event("a6", "customers", "2026-12-10", "Osprey, training", at(11), at(12)),
  event("a7", "work", "2026-12-11", "Release 2.4", at(9, 30), at(10)), event("a8", "personal", "2026-12-12", "Leo's birthday", undefined), event("a9", "work", "2026-12-15", "Budget 2027", at(9), at(10, 30)), event("a10", "work", "2026-12-15", "Design review", at(11), at(12)), event("a11", "customers", "2026-12-15", "Tidewater, renewal", at(14), at(14, 45)), event("a12", "personal", "2026-12-15", "Concert", at(20), at(22)),
  event("a13", "customers", "2026-12-17", "Lumen, launch day", undefined), event("a14", "work", "2026-12-18", "Interviews", at(13), at(17)), event("b1", "work", "2027-01-04", "Plan the quarter", at(9, 30), at(11)), event("b2", "customers", "2027-01-05", "Halcyon, test starts", undefined), event("b3", "work", "2027-01-08", "Release 2.6", at(9, 30), at(10)),
];


const mate = (id: string, name: string, role: string, team: string, city: string, zone: string, presence: Teammate["presence"], manager: string | undefined, since: string, skills: string[], about: string): Teammate => ({ id, name, role, team, city, zone, presence, manager, since, skills, about, email: `${name.split(" ")[0].toLowerCase()}@lambda.example` });
const TEAM = [
  mate("ana", "Ana Silva", "Founder", "Product", "Lisbon", "Europe/Lisbon", "online", undefined, "Jan 2024", ["Paywalls", "Hiring"], "Started Lambda after drawing the same settings screen for the tenth time."),
  mate("leo", "Leo Park", "Head of mobile", "Mobile", "Seoul", "Asia/Seoul", "away", "ana", "Mar 2024", ["Expo", "Offline"], "Makes sure everything works on a plane, and on a five year old phone."),
  mate("maya", "Maya Cole", "Head of design", "Design", "London", "Europe/London", "online", "ana", "Feb 2024", ["Icons", "Motion"], "Draws the screens and removes one thing from each before it ships."),
  mate("tom", "Tom Reed", "Head of web", "Web", "New York", "America/New_York", "offline", "ana", "Jun 2024", ["Speed", "Payments"], "Counts milliseconds, then counts them again."),
  mate("ines", "Ines Roy", "Customer lead", "Customers", "Montreal", "America/Toronto", "online", "ana", "Sep 2024", ["Docs", "Refunds"], "Answers first, and writes the guide so nobody has to ask twice."),
  mate("sam", "Sam Fox", "Mobile developer", "Mobile", "Cape Town", "Africa/Johannesburg", "online", "leo", "Jan 2025", ["Gestures", "Android"], "Finds the bug that only happens with the keyboard open."),
  mate("priya", "Zoe Adams", "Mobile developer", "Mobile", "Chicago", "America/Chicago", "offline", "leo", "Aug 2025", ["Tests", "iPad"], "Tests on the bus, on purpose."),
  mate("kenji", "Kenji Mori", "Product designer", "Design", "Osaka", "Asia/Tokyo", "away", "maya", "Apr 2025", ["Figma", "Charts"], "Keeps the Figma file as tidy as the code."),
  mate("chloe", "Chloe Martin", "Illustrator", "Design", "Lyon", "Europe/Paris", "online", "maya", "Oct 2025", ["Drawings", "Color"], "Drew every face you see in the previews."),
  mate("daniel", "Daniel Okoye", "Web developer", "Web", "Lagos", "Africa/Lagos", "online", "tom", "May 2025", ["Access", "Forms"], "Uses every page with the keyboard before saying it is done."),
  mate("eva", "Eva Lindqvist", "Support", "Customers", "Stockholm", "Europe/Stockholm", "online", "ines", "Nov 2025", ["Accounts", "Invoices"], "Has a kind word and a working link for everything."),
  mate("amina", "Amina Diallo", "Support", "Customers", "Dakar", "Africa/Dakar", "away", "ines", "Feb 2026", ["Stores", "Onboarding"], "Helped forty apps through their first store review."),
];

const TONES = { Clay: "#c0694a", Moss: "#7a8b5c", Sand: "#d3b88c", Ink: "#40495c", Sky: "#86a9bf", Plum: "#8a5570", Cream: "#e8dcc6" };
const tones = (...names: (keyof typeof TONES)[]) => names.map((name) => ({ name, hex: TONES[name] }));
const product = (id: keyof typeof ART, name: string, detail: string, category: string, price: number, stock: number, colors: ShopProduct["colors"], rating: number, reviews: number, more?: Partial<ShopProduct>): ShopProduct => ({ id, name, detail, category, price, stock, colors, rating, reviews, image: (c) => ART[id](c.hex), ...more });
const PRODUCTS = [
  product("lamp", "Dune lamp", "Linen and oak", "Lighting", 128, 14, tones("Clay", "Moss", "Cream"), 4.8, 212),
  product("chair", "Nook chair", "Wool, solid beech", "Furniture", 390, 4, tones("Moss", "Ink", "Clay"), 4.9, 87, { isNew: true }),
  product("vase", "Tall vase", "Stoneware, 32 cm", "Objects", 64, 23, tones("Sky", "Sand", "Plum"), 4.7, 140),
  product("mug", "Morning mug", "Holds 35 cl", "Kitchen", 22, 60, tones("Sand", "Clay", "Ink", "Sky"), 4.9, 431),
  product("blanket", "Four winter blankets", "Recycled wool, set", "Textiles", 180, 9, tones("Plum", "Sky"), 4.6, 58, { was: 240 }),
  product("stool", "Round stool", "Oak and paint", "Furniture", 145, 0, tones("Ink", "Cream"), 4.5, 39),
  product("clock", "Quiet clock", "No ticking sound", "Objects", 88, 12, tones("Moss", "Clay", "Ink"), 4.4, 76),
  product("bowl", "Fruit bowl", "Turned by hand", "Kitchen", 54, 17, tones("Ink", "Sand"), 4.8, 103),
  product("planter", "Window planter", "Drains by itself", "Objects", 46, 31, tones("Clay", "Sky", "Cream"), 4.7, 95, { isNew: true }),
];

const board = { className: FULL };




/* Metrics: 180 days so every range has a period before it. */
const wave = (base: number, swing: number, seed: number, trend = 0.002) => Array.from({ length: 180 }, (_, i) => { const week = [0.86, 1.04, 1.08, 1.06, 1.02, 0.8, 0.74][(i + 3) % 7]; const spike = i === 148 || i === 171 ? 1.9 : i === 149 || i === 172 ? 1.4 : 1; return Math.round(base * (1 + trend * i) * week * spike * (1 + swing * Math.sin(i / 5 + seed) * 0.5)); });
const row = (id: string, label: string, value: number, change: number, icon?: React.ReactNode) => ({ id, label, value, change, icon });
const METRICS = {
  brand: { name: "halden.io", logo: <span className="grid size-7 place-items-center rounded-lg bg-[#111] text-white ring-1 ring-inset ring-white/15"><svg viewBox="0 0 16 16" className="size-4" aria-hidden><path d="M8 2a6 6 0 1 0 6 6H8z" fill="currentColor" /></svg></span> },
  user: { name: "Maya Cole", email: "maya@halden.io" },
  days: Array.from({ length: 180 }, (_, i) => addDays(TODAY, i - 179)),
  series: { visitors: wave(1650, 0.3, 1), views: wave(4800, 0.28, 1.3), signups: wave(58, 0.4, 2), bounce: wave(42, 0.08, 3, 0).map((n) => n), duration: wave(148, 0.1, 4, 0.0005) },
  pages: [row("/", "/", 32093, 18.2), row("/pricing", "/pricing", 14940, 17), row("/product/invoicing", "/product/invoicing", 8853, 34.6), row("/signup", "/signup", 6640, 27.6), row("/blog/net-30-is-dead", "/blog/net-30-is-dead", 5201, 15.8), row("/docs/api", "/docs/api", 4120, 8.2), row("/changelog", "/changelog", 2310, -4.1), row("/careers", "/careers", 1180, 12)],
  entries: [row("e/", "/", 24180, 12.1), row("e/blog/net-30-is-dead", "/blog/net-30-is-dead", 4920, 41.2), row("e/pricing", "/pricing", 3880, 9.8), row("e/docs/api", "/docs/api", 2210, 6.3)],
  referrers: [row("direct", "Direct", 19920, 31.6, icon(Link01Icon)), row("google", "Google", 14940, 21.9, logo("google")), row("x", "X", 4703, 16.2, logo("x")), row("reddit", "Reddit", 3431, 37.9, logo("reddit")), row("github", "GitHub", 2656, 22.5, logo("github")), row("youtube", "YouTube", 1490, -8.4, logo("youtube")), row("medium", "Medium", 820, 4.4, logo("medium"))],
  campaigns: [row("launch", "launch_week", 6420, 120.4), row("newsletter", "newsletter_dec", 3110, 14.2), row("partner", "partner_stripe", 1760, 9.1)],
  countries: [
    { ...row("us", "United States", 18420, 14.2), flag: "🇺🇸" }, { ...row("de", "Germany", 7210, 22.4), flag: "🇩🇪" }, { ...row("gb", "United Kingdom", 5980, 9.6), flag: "🇬🇧" },
    { ...row("fr", "France", 4310, 18.1), flag: "🇫🇷" }, { ...row("in", "India", 3870, 31), flag: "🇮🇳" }, { ...row("br", "Brazil", 2440, 12.5), flag: "🇧🇷" },
    { ...row("jp", "Japan", 1980, 6.2), flag: "🇯🇵" }, { ...row("ch", "Switzerland", 1450, 27.3), flag: "🇨🇭" }, { ...row("at", "Austria", 960, 19), flag: "🇦🇹" },
  ],
  devices: [{ id: "desktop", label: "Desktop", value: 61 }, { id: "mobile", label: "Mobile", value: 34 }, { id: "tablet", label: "Tablet", value: 5 }],
  browsers: [row("chrome", "Chrome", 27410, 12.4), row("safari", "Safari", 14230, 18.9), row("firefox", "Firefox", 4120, -3.2), row("edge", "Edge", 3010, 5.1), row("arc", "Arc", 1860, 44.2)],
  systems: [row("mac", "macOS", 21980, 16.3), row("win", "Windows", 14420, 4.2), row("ios", "iOS", 11210, 21.7), row("android", "Android", 4810, 9.9), row("linux", "Linux", 1620, 13.1)],
  goals: [
    { id: "g1", name: "Signed up", kind: "Page", target: "/welcome", conversions: 1926, change: 17.5 },
    { id: "g2", name: "Started checkout", kind: "Event", target: "checkout_started", conversions: 642, change: 22.1 },
    { id: "g3", name: "Read the API docs", kind: "Page", target: "/docs/api", conversions: 1480, change: 8.2 },
    { id: "g4", name: "Booked a demo", kind: "Event", target: "demo_booked", conversions: 118, change: -3.4 },
    { id: "g5", name: "Invited a teammate", kind: "Event", target: "invite_sent", conversions: 388, change: 31 },
    { id: "g6", name: "Opened pricing", kind: "Page", target: "/pricing", conversions: 4210, change: 12.7 },
  ] as MetricsGoal[],
  views: [
    { id: "launch", name: "Launch week", range: 7, icon: icon(Rocket01Icon) },
    { id: "pricing", name: "Pricing page", range: 30, icon: icon(Invoice01Icon) },
    { id: "organic", name: "Organic search", range: 90, source: "google", icon: logo("google") },
    { id: "dach", name: "DACH visitors", range: 30, country: "de", icon: icon(Globe02Icon) },
  ] as MetricsView[],
  live: 142,
};

/* CRM: one set of records for people, companies, deals and tasks. */
const ev = (id: string, type: CrmEvent["type"], text: string, time: string, who?: string): CrmEvent => ({ id, type, text, time, who });
const crmPerson = (id: string, name: string, role: string, company: string, domain: string, status: CrmPerson["status"], owner: string, touched: number, timeline: CrmEvent[], favorite?: boolean): CrmPerson => ({ id, name, role, company, status, owner, touched, timeline, favorite, email: `${name.split(" ")[0].toLowerCase()}@${domain}`, phone: `+1 415 555 01${id.slice(-2)}` });
const CRM = {
  brand: { name: "Vela", logo: <span className="grid size-7 place-items-center rounded-lg bg-[#111] text-white ring-1 ring-inset ring-white/15"><svg viewBox="0 0 16 16" className="size-3.5" aria-hidden><circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" strokeWidth="2.4" /></svg></span> },
  me: { name: "Ana Silva", email: "ana@vela.so" },
  owners: ["Ana Silva", "Leo Park", "Maya Cole", "Tom Reed"],
  companies: [
    { name: "Stripe", logo: logo("stripe"), domain: "stripe.com", industry: "Payments", size: "8,000" },
    { name: "Linear", logo: logo("linear"), domain: "linear.app", industry: "Software", size: "120" },
    { name: "Notion", logo: logo("notion"), domain: "notion.so", industry: "Productivity", size: "800" },
    { name: "Figma", logo: logo("figma"), domain: "figma.com", industry: "Design", size: "1,400" },
    { name: "Vercel", logo: logo("vercel"), domain: "vercel.com", industry: "Cloud", size: "600" },
    { name: "Shopify", logo: logo("shopify"), domain: "shopify.com", industry: "Commerce", size: "8,300" },
    { name: "Supabase", logo: logo("supabase"), domain: "supabase.com", industry: "Databases", size: "150" },
    { name: "PostHog", logo: logo("posthog"), domain: "posthog.com", industry: "Analytics", size: "90" },
  ],
  people: [
    crmPerson("p01", "Nora Blum", "Head of product", "Stripe", "stripe.com", "Customer", "Ana Silva", 0, [ev("a1", "mail", "Legal is happy with the contract. Asks to keep the price for 20 more seats.", "Today", "Nora Blum"), ev("a2", "call", "Went through the contract line by line, 32 minutes.", "Dec 17", "Ana Silva"), ev("a3", "deal", "Expansion moved to Negotiation", "Dec 15"), ev("a4", "note", "Budget opens in the new quarter. Champion is the CFO.", "Dec 9", "Ana Silva")], true),
    crmPerson("p02", "Ines Roy", "Engineering manager", "Linear", "linear.app", "Lead", "Leo Park", 1, [ev("b1", "call", "Demo with three engineers. Loved the keyboard flow.", "Yesterday", "Leo Park"), ev("b2", "mail", "Sent the security pack.", "Dec 18", "Leo Park")]),
    crmPerson("p03", "Priya Nair", "Growth lead", "Notion", "notion.so", "Customer", "Maya Cole", 1, [ev("c1", "mail", "Wants to test the shorter onboarding with half of new users.", "Yesterday", "Priya Nair"), ev("c2", "call", "Shared the numbers of November.", "Dec 20", "Maya Cole")], true),
    crmPerson("p04", "Omar Haddad", "Design director", "Figma", "figma.com", "Lead", "Ana Silva", 3, [ev("d1", "call", "Two apps to ship before March. Looks at one other product.", "Dec 18", "Ana Silva")]),
    crmPerson("p05", "Chloe Martin", "VP platform", "Vercel", "vercel.com", "Customer", "Tom Reed", 4, [ev("e1", "deal", "Renewal won, $88,000", "Dec 12"), ev("e2", "mail", "Thanks for the quick turnaround on the DPA.", "Dec 11", "Chloe Martin")], true),
    crmPerson("p06", "Kenji Mori", "Staff engineer", "Shopify", "shopify.com", "Partner", "Leo Park", 6, [ev("f1", "note", "Co-marketing post goes live in January.", "Dec 15", "Leo Park")]),
    crmPerson("p07", "Lucia Ferri", "CTO", "Supabase", "supabase.com", "Lead", "Maya Cole", 9, [ev("g1", "mail", "Asked for SOC 2 report and a sandbox.", "Dec 12", "Lucia Ferri")]),
    crmPerson("p08", "Daniel Okoye", "Head of data", "PostHog", "posthog.com", "Lead", "Ana Silva", 16, [ev("h1", "call", "Interested, but waiting on headcount.", "Dec 5", "Ana Silva")]),
    crmPerson("p09", "Eva Lindqvist", "Product designer", "Figma", "figma.com", "Partner", "Tom Reed", 2, [ev("i1", "note", "Will speak at our January meetup.", "Dec 19", "Tom Reed")]),
    crmPerson("p10", "Marco Costa", "COO", "Stripe", "stripe.com", "Customer", "Ana Silva", 21, [ev("j1", "mail", "Quarterly review moved to January.", "Nov 30", "Marco Costa")]),
    crmPerson("p11", "Zoe Adams", "Ops manager", "Linear", "linear.app", "Churned", "Maya Cole", 34, [ev("k1", "note", "Moved to an in-house tool. Open to talk in Q3.", "Nov 17", "Maya Cole")]),
    crmPerson("p12", "Amina Diallo", "Founder", "PostHog", "posthog.com", "Lead", "Leo Park", 0, [ev("l1", "mail", "Booked a call for Monday 10am.", "Today", "Amina Diallo")]),
    crmPerson("p13", "Jonas Weber", "Finance lead", "Notion", "notion.so", "Customer", "Tom Reed", 15, [ev("m1", "mail", "Invoice for December paid.", "Dec 6", "Jonas Weber")]),
  ],
  deals: [
    { id: "d1", title: "Stripe expansion, 120 seats", company: "Stripe", person: "Nora Blum", value: 172500, stage: "Negotiation", close: "Jan 15" },
    { id: "d2", title: "Linear team plan", company: "Linear", person: "Ines Roy", value: 36000, stage: "Demo", close: "Feb 2" },
    { id: "d3", title: "Notion onboarding pilot", company: "Notion", person: "Priya Nair", value: 24000, stage: "Proposal", close: "Jan 20" },
    { id: "d4", title: "Figma design system seats", company: "Figma", person: "Omar Haddad", value: 46000, stage: "Qualified", close: "Mar 1" },
    { id: "d5", title: "Vercel renewal", company: "Vercel", person: "Chloe Martin", value: 88000, stage: "Won", close: "Dec 12" },
    { id: "d6", title: "Supabase enterprise", company: "Supabase", person: "Lucia Ferri", value: 64000, stage: "Proposal", close: "Feb 14" },
    { id: "d7", title: "PostHog data team", company: "PostHog", person: "Daniel Okoye", value: 18000, stage: "Qualified", close: "Mar 20" },
    { id: "d8", title: "PostHog founders plan", company: "PostHog", person: "Amina Diallo", value: 12000, stage: "Demo", close: "Jan 28" },
    { id: "d9", title: "Notion finance add on", company: "Notion", person: "Jonas Weber", value: 9600, stage: "Won", close: "Dec 3" },
  ] as CrmDeal[],
  tasks: [
    { id: "t1", title: "Send revised order form", person: "Nora Blum", due: "Overdue" },
    { id: "t2", title: "Check in after the quiet weeks", person: "Daniel Okoye", due: "Today" },
    { id: "t3", title: "Prepare Monday call agenda", person: "Amina Diallo", due: "Today" },
    { id: "t4", title: "Share SOC 2 report", person: "Lucia Ferri", due: "Tomorrow" },
    { id: "t5", title: "Book QBR for January", person: "Marco Costa", due: "Dec 28" },
    { id: "t6", title: "Thank Chloe for the renewal", person: "Chloe Martin", due: "Dec 12", done: true },
  ] as CrmTask[],
};


const DEMOS: Record<string, ComponentType> = {
  "kanban-board": () => <KanbanBoard {...board} title="Mobile" cards={CARDS} onOpen={(id) => toast({ title: CARDS.find((c) => c.id === id)?.title ?? "New card", description: "Open your own page here." })} columns={[{ id: "todo", label: "To do", color: "#8a8f98" }, { id: "progress", label: "In progress", color: "#f0b429", limit: 3 }, { id: "review", label: "In review", color: "#2fb380", limit: 2 }, { id: "done", label: "Done", color: "#7c78e0" }]} />,
  "gantt-timeline": () => (
    <GanttTimeline
      {...board} title="Roadmap" today={TODAY} milestones={[{ day: "2027-01-28", label: "Launch" }]}
      groups={[
        { id: "mobile", label: "Mobile", color: "#7c78e0", tasks: [{ id: "g1", title: "Offline mode", start: "2026-12-07", end: "2027-01-08", person: "Leo Park", progress: 62 }, { id: "g2", title: "Test with ten teams", start: "2027-01-11", end: "2027-01-20", person: "Sam Fox", after: "g1" }, { id: "g3", title: "Store review", start: "2027-01-21", end: "2027-01-27", person: "Leo Park", after: "g2" }] },
        { id: "design", label: "Design", color: "#f0b429", tasks: [{ id: "g4", title: "Onboarding drawings", start: "2026-12-10", end: "2026-12-23", person: "Maya Cole", progress: 85 }, { id: "g5", title: "Launch film", start: "2026-12-28", end: "2027-01-19", person: "Chloe Martin", after: "g4" }, { id: "g6", title: "Store pictures", start: "2027-01-13", end: "2027-01-19", person: "Kenji Mori" }] },
        { id: "web", label: "Web", color: "#2fb380", tasks: [{ id: "g7", title: "New pricing page", start: "2026-12-14", end: "2027-01-06", person: "Tom Reed", progress: 40 }, { id: "g8", title: "Docs for offline mode", start: "2027-01-07", end: "2027-01-18", person: "Ines Roy", after: "g1" }] },
        { id: "growth", label: "Growth", color: "#d0608f", tasks: [{ id: "g9", title: "Write the announcement", start: "2027-01-11", end: "2027-01-22", person: "Ines Roy" }, { id: "g10", title: "Launch week", start: "2027-01-28", end: "2027-02-03", person: "Ana Silva", after: "g3" }] },
      ]}
    />
  ),
  "metrics-dashboard": () => <MetricsDashboard {...board} {...METRICS} />,
  "revenue-dashboard": () => (
    <RevenueDashboard
      {...board} title="Revenue" months={MONTHS} goal={{ amount: 60000, by: "March 2027" }}
      daily={{ labels: DAYS.map((d) => write(d)), values: series(1380, 0.34, 9) }}
      cohorts={[{ label: "Jul", size: 64, active: [64, 58, 54, 52, 51, 50] }, { label: "Aug", size: 71, active: [71, 65, 61, 59, 58] }, { label: "Sep", size: 78, active: [78, 72, 69, 67] }, { label: "Oct", size: 83, active: [83, 78, 75] }, { label: "Nov", size: 80, active: [80, 75] }, { label: "Dec", size: 96, active: [96] }]}
      payments={([["Tidewater", "Dec 21", "2026-12-21", 129, "Paid"], ["Fernhill", "Dec 20", "2026-12-20", 1290, "Paid"], ["Lumen", "Dec 20", "2026-12-20", 49, "Failed"], ["Northwind", "Dec 18", "2026-12-18", 1290, "Paid"], ["Halcyon Labs", "Dec 16", "2026-12-16", 980, "Due"], ["Osprey", "Dec 15", "2026-12-15", 49, "Paid"]] as const).map(([name, date, day, amount, status], i) => ({ id: String(i), customer: name, logo: <Mark name={name} />, date, day, amount, status }))}
    />
  ),
  "inbox-triage": () => <InboxTriage {...board} mails={MAILS} splits={["Important", "Apps", "Newsletters"]} onReply={() => wait(900)} />,
  "support-conversation": () => (
    <SupportConversation
      {...board} cases={CASES} me="Ana Silva" onSend={() => wait(600)}
      macros={[{ label: "Say hello", text: "Hi {name}, thank you for writing. I am looking at it now." }, { label: "Refund sent", text: "Hi {name}, the refund is on its way. It reaches your card in five to ten days." }, { label: "Ask for a picture", text: "Could you send a picture of the screen? It helps us find the problem faster." }]}
      onSuggest={async (id) => { await wait(1100); return { s1: "Hi Jonas, you are right, and we are sorry. One of the two payments of $129 is being refunded and reaches your card in five to ten days. The correct invoice will be in your inbox today, well before Wednesday.", s2: "Hi Chloe, open Settings, then Brand, and drop the SVG on the current logo. It will be sharp on every phone, and your team sees it at once.", s3: "Hi Kenji, nobody loses work. When two people change the same screen, you see both versions and choose. You can also work on different screens at the same time.", s4: "Hi Lucia, yes, we can move your account to Europe. It takes about an hour, during which the app stays open but nothing can be changed. Which evening suits you?", s5: "Hi Marco, nine days, well done! Dark empty states are a very good idea. I added yours to our list and will write to you when they are ready." }[id] ?? "Thank you for your message. We are looking at it."; }}
    />
  ),
  "help-center": () => <HelpCenter className="h-[100dvh]" logo={<span className="flex items-center gap-2 text-sm font-medium"><LogoMark className="size-5" />Lambda</span>} topics={TOPICS} popular={["install", "purchases", "refund", "stores"]} actions={<Button size="sm" className="rounded-full bg-foreground text-background hover:bg-foreground/85">Open the app</Button>} contact={{ people: ["Ines Roy", "Eva Lindqvist", "Amina Diallo"], reply: "We answer in about two hours, every working day.", onContact: () => toast({ title: "Open your own contact form here" }) }} />,
  "week-calendar": () => <WeekCalendar {...board} events={EVENTS} calendars={CALENDARS} today={TODAY} now={at(10, 40)} />,
  "month-calendar": () => <MonthCalendar {...board} events={EVENTS} calendars={CALENDARS} today={TODAY} />,
  "crm-contacts": () => <CrmContacts {...board} {...CRM} />,
  "team-directory": () => <TeamDirectory {...board} people={TEAM} onMessage={(id) => toast({ title: `Message to ${TEAM.find((p) => p.id === id)?.name}`, description: "Open your own chat here." })} />,
  "product-listing": () => <ProductListing className="h-[100dvh]" title="For the home" text="Nine quiet objects, made in small series." products={PRODUCTS} freeShipping={150} defaultCart={[{ product: "mug", color: "Clay", quantity: 2 }]} onOpen={(id, color) => toast({ title: PRODUCTS.find((p) => p.id === id)!.name, description: `Open the product page, in ${color}.` })} onCheckout={async (cart) => { await wait(900); toast({ title: "Ready to pay", description: `${cart.reduce((a, l) => a + l.quantity, 0)} items sent to your checkout.`, tone: "success" }); }} />,
  "product-detail": () => (
    <ProductDetail
      className="h-[100dvh]" name="Dune lamp" text="A soft light for the end of the day. The linen shade is sewn by hand, and the oak foot comes from a workshop that has done nothing else for sixty years."
      breadcrumb={[{ label: "Fernhill", href: "#" }, { label: "Lighting", href: "#" }, { label: "Dune lamp" }]}
      colors={tones("Clay", "Moss", "Cream", "Ink")} sizes={[{ name: "Small", detail: "28 cm", price: 96, stock: 21 }, { name: "Medium", detail: "40 cm", price: 128, stock: 4 }, { name: "Large", detail: "55 cm", price: 172, stock: 0 }]}
      views={[{ label: "on a table", image: (c) => ART.lamp(c.hex) }, { label: "at night", image: (c) => LAMP_VIEWS.night(c.hex) }, { label: "from close", image: (c) => LAMP_VIEWS.close(c.hex) }, { label: "in three sizes", image: (c) => LAMP_VIEWS.sizes(c.hex) }]}
      facts={[{ icon: DeliveryTruck01Icon, text: "At your door before December 24" }, { icon: DeliveryReturn01Icon, text: "Send it back for free within 30 days" }]}
      details={[{ title: "Materials and care", content: "Linen, oak and a steel frame. Dust the shade with a dry cloth, and oil the wood once a year." }, { title: "Light bulb", content: "Takes a standard E27 bulb, up to 40 watts. A warm one is in the box." }, { title: "Delivery and returns", content: "Free above $150. If you change your mind, print the label from your account and drop the box at any post office." }]}
      rating={4.8} ratings={[178, 24, 6, 3, 1]}
      reviews={[{ id: "1", person: "Amina Diallo", rating: 5, date: "December 14", title: "The room feels calmer", text: "The light is warm without being yellow. We read next to it every evening. The clay color is a little deeper than on my screen, and I like it more.", bought: "Clay, medium" }, { id: "2", person: "Jonas Weber", rating: 4, date: "December 2", title: "Beautiful, short cable", text: "Very well made. I only wish the cable were longer: I had to move the table closer to the wall.", bought: "Moss, small" }, { id: "3", person: "Lucia Ferri", rating: 5, date: "November 21", title: "Second one in the house", text: "Bought one for the bedroom, then one for the desk. It came well packed, two days early.", bought: "Cream, medium" }]}
      related={PRODUCTS.filter((p) => ["vase", "chair", "clock", "blanket"].includes(p.id)).map((p) => ({ name: p.name, price: `$${p.price}`, href: "#", image: p.image(p.colors[0]) }))}
      onAdd={() => wait(700)} onSave={(saved) => toast({ title: saved ? "Saved for later" : "No longer saved" })}
    />
  ),
  "invoice-studio": () => (
    <InvoiceStudio
      {...board} today={TODAY} history={[{ number: "LS-0141", customer: "Tidewater", amount: 4200, day: "2026-12-30", status: "Due" }, { number: "LS-0140", customer: "Fernhill", amount: 12900, day: "2026-12-12", status: "Overdue" }, { number: "LS-0139", customer: "Halcyon Labs", amount: 2480, day: "2026-12-05", status: "Paid" }, { number: "LS-0138", customer: "Northwind", amount: 7600, day: "2026-11-28", status: "Paid" }, { number: "LS-0137", customer: "Tidewater", amount: 3900, day: "2026-11-20", status: "Overdue" }, { number: "LS-0136", customer: "Fernhill", amount: 1850, day: "2026-11-02", status: "Paid" }]} from={{ name: "Lambda Studio", logo: <span className="flex items-center gap-2 text-base font-medium"><LogoMark className="size-6" />Lambda</span>, address: ["12 Rua das Flores", "1200 Lisbon, Portugal"] }}
      customers={([["Northwind", "nora", "400 Harbor Street, Boston"], ["Halcyon Labs", "priya", "18 Rue Verte, Montreal"], ["Fernhill", "lucia", "Via Roma 7, Turin"], ["Tidewater", "jonas", "Speicherweg 3, Hamburg"]] as const).map(([name, who, address]) => ({ id: name, name, email: `${who}@${name.split(" ")[0].toLowerCase()}.example`, address: address.split(/, /), logo: <Mark name={name} /> }))}
      defaultValue={{ number: "INV-0219", customer: "Northwind", day: TODAY, terms: 30, currency: "USD", discount: 10, tax: 8, color: "#5b63d3", note: "Thank you for a good year together.\nPlease write the invoice number with your payment.", lines: [{ id: "a", text: "Team plan, 20 seats, one year", quantity: 20, price: 129 }, { id: "b", text: "Onboarding, two workshops", quantity: 2, price: 640 }, { id: "c", text: "Custom paywall", quantity: 1, price: 1850.5 }] }}
      onSend={() => wait(1000)} onDownload={(i) => toast({ title: `${i.number}.pdf`, description: "Make the PDF on your server with these values." })}
    />
  ),
  "docs-site": () => <DocsSite className="h-[100dvh]" logo={<span className="flex items-center gap-2 text-sm font-medium"><LogoMark className="size-5" />Lambda <span className="font-normal text-muted-foreground">Docs</span></span>} groups={DOCS} actions={<Button size="sm" variant="secondary" aria-label="GitHub">{icon(GithubIcon)}</Button>} />,
};

export default function PageDemo({ slug }: { slug: string }) {
  const Preview = DEMOS[slug];
  return Preview ? <Preview /> : null;
}
