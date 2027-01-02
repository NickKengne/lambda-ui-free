"use client";

import { useEffect, useState, type RefObject } from "react";
import { BankIcon, BubbleChatIcon, CircleIcon, Comment01Icon, DiscoverCircleIcon, Cursor02Icon, Exchange01Icon, FrameIcon, HandIcon, Home01Icon, MoneyReceive01Icon, MoneySend01Icon, Notification03Icon, PenTool03Icon, SquareIcon, TextIcon } from "@hugeicons/core-free-icons";
import { AssistantNavbar } from "@/components/lambda/assistant-navbar";
import { BankNavbar } from "@/components/lambda/bank-navbar";
import { BrandLogo } from "@/components/lambda/brand-logo";
import { CalendarNavbar, type CalendarView } from "@/components/lambda/calendar-navbar";
import { CourseNavbar } from "@/components/lambda/course-navbar";
import { DeliveryNavbar } from "@/components/lambda/delivery-navbar";
import { EditorNavbar } from "@/components/lambda/editor-navbar";
import { MarketNavbar, type Market } from "@/components/lambda/market-navbar";
import { NewsNavbar } from "@/components/lambda/news-navbar";
import { PlayerNavbar, type PlayerTrack } from "@/components/lambda/player-navbar";
import { SocialNavbar } from "@/components/lambda/social-navbar";
import { StreamingNavbar, type StreamingTitle } from "@/components/lambda/streaming-navbar";
import { toast } from "@/components/lambda/toast";
import { TravelNavbar, type TravelTrip } from "@/components/lambda/travel-navbar";
import { TODAY } from "@/lib/library/fake";
import { Mark } from "./marks";

/** The navbars with their sample content. The library shows them over a page, the page builder alone. */

export function AssistantBar() {
  const [model, setModel] = useState("opus");
  const [title, setTitle] = useState("Pricing page rewrite");
  const [temporary, setTemporary] = useState(false);
  const [messages, setMessages] = useState(86000);
  return (
    <AssistantNavbar
      models={[
        { id: "opus", name: "Claude Opus", detail: "For long, careful work", logo: <BrandLogo brand="claude" /> },
        { id: "gpt", name: "GPT", detail: "For everyday questions", logo: <BrandLogo brand="openai" /> },
        { id: "gemini", name: "Gemini", detail: "For images and long videos", logo: <BrandLogo brand="gemini" /> },
        { id: "mistral", name: "Mistral", detail: "For quick answers", logo: <BrandLogo brand="mistral" /> },
      ]}
      model={model} onModelChange={setModel} title={title} onTitleChange={setTitle}
      context={[{ label: "Messages", tokens: messages }, { label: "Files", tokens: messages ? 31000 : 0 }, { label: "Instructions", tokens: 6000 }]} contextLimit={200000}
      temporary={temporary} onTemporaryChange={setTemporary}
      onNewChat={() => { setTitle("New chat"); setMessages(0); }} onShare={() => toast({ title: "Link copied", tone: "success" })} onSidebar={() => toast({ title: "Opens your conversations" })}
    />
  );
}

export function EditorBar() {
  const [file, setFile] = useState("Checkout flow");
  const [saved, setSaved] = useState<"saved" | "saving">("saved");
  const [tool, setTool] = useState("move");
  const [zoom, setZoom] = useState(100);
  const [undone, setUndone] = useState(0);
  const [following, setFollowing] = useState<string | null>(null);
  useEffect(() => {
    if (saved !== "saving") return;
    const timer = setTimeout(() => setSaved("saved"), 900);
    return () => clearTimeout(timer);
  }, [saved]);
  const say = (title: string) => () => toast({ title });
  return (
    <EditorNavbar
      logo={<Mark name="Lumen" className="size-5" />}
      menus={[
        { label: "File", items: [{ label: "New file", shortcut: "⌘N", onSelect: say("New file") }, { label: "Duplicate", onSelect: say("File duplicated") }, { label: "Version history", onSelect: say("Opens the history"), separated: true }, { label: "Export", shortcut: "⇧⌘E", onSelect: say("Opens the export") }] },
        { label: "Edit", items: [{ label: "Copy as CSS", onSelect: say("CSS copied") }, { label: "Copy as SVG", onSelect: say("SVG copied") }, { label: "Paste to replace", shortcut: "⇧⌘R", disabled: true }, { label: "Select all", shortcut: "⌘A", separated: true }] },
        { label: "View", items: [{ label: "Rulers", shortcut: "⇧R" }, { label: "Layout grid", shortcut: "⌃G" }, { label: "Outlines", shortcut: "⌘Y" }, { label: "Hide the panels", shortcut: "⌘\\", separated: true }] },
      ]}
      file={file} onFileChange={(name) => { setFile(name); setSaved("saving"); }} saved={saved}
      tools={[{ id: "move", label: "Move", icon: Cursor02Icon, shortcut: "v" }, { id: "frame", label: "Frame", icon: FrameIcon, shortcut: "f" }, { id: "rectangle", label: "Rectangle", icon: SquareIcon, shortcut: "r" }, { id: "ellipse", label: "Ellipse", icon: CircleIcon, shortcut: "o" }, { id: "pen", label: "Pen", icon: PenTool03Icon, shortcut: "p" }, { id: "text", label: "Text", icon: TextIcon, shortcut: "t" }, { id: "hand", label: "Hand", icon: HandIcon, shortcut: "h" }, { id: "comment", label: "Comment", icon: Comment01Icon, shortcut: "c" }]}
      tool={tool} onToolChange={setTool} zoom={zoom} onZoomChange={setZoom} onZoomFit={() => setZoom(68)}
      canUndo={undone < 3} canRedo={undone > 0} onUndo={() => { setUndone(undone + 1); setSaved("saving"); }} onRedo={() => { setUndone(undone - 1); setSaved("saving"); }}
      people={[{ name: "Maya Cole", color: "#d6409f" }, { name: "Leo Park", color: "#0f8a5f" }, { name: "Priya Nair", color: "#c2590f" }]} following={following} onFollow={setFollowing}
      onPresent={say("Starts the presentation")} onShare={say("Opens sharing")}
    />
  );
}

const TRACKS: PlayerTrack[] = [
  { id: "harbour", title: "Harbour Lights", artist: "Nora Blum", cover: "/assets/photos/dusk-1.svg", length: 214, liked: true },
  { id: "second", title: "Second Summer", artist: "The Long Field", cover: "/assets/photos/sea-1.svg", length: 187 },
  { id: "glass", title: "Glass Avenue", artist: "Kenji Mori", cover: "/assets/photos/dusk-2.svg", length: 243 },
  { id: "north", title: "North of Here", artist: "Eva Lindqvist", cover: "/assets/photos/snow-2.svg", length: 265 },
  { id: "slow", title: "Slow River", artist: "Marco Costa", cover: "/assets/photos/forest-2.svg", length: 198 },
];

export function PlayerBar() {
  const [tab, setTab] = useState("home");
  const [queue, setQueue] = useState(TRACKS);
  const [track, setTrack] = useState("harbour");
  const [playing, setPlaying] = useState(true);
  const [position, setPosition] = useState(72);
  const play = (id: string) => { setTrack(id); setPosition(0); setPlaying(true); };
  // Stands in for an audio element: a second more each second, then the next song
  useEffect(() => {
    if (!playing) return;
    const index = queue.findIndex((t) => t.id === track);
    const timer = setTimeout(() => {
      if (position < queue[index].length) return setPosition(position + 1);
      setTrack(queue[(index + 1) % queue.length].id);
      setPosition(0);
    }, 1000);
    return () => clearTimeout(timer);
  }, [playing, position, queue, track]);
  return (
    <PlayerNavbar
      logo={<Mark name="Tidewater" className="size-6" />} tabs={[{ id: "home", label: "Home" }, { id: "library", label: "Library" }, { id: "radio", label: "Radio" }]} tab={tab} onTabChange={setTab}
      queue={queue} track={track} onTrackChange={play} playing={playing} onPlayingChange={setPlaying} position={position} onSeek={setPosition}
      onLike={(id) => setQueue((q) => q.map((t) => (t.id === id ? { ...t, liked: !t.liked } : t)))} onSearch={() => toast({ title: "Opens your search" })} user={{ name: "Ana Silva" }}
    />
  );
}

const FILMS: Record<string, StreamingTitle[]> = {
  drama: [{ id: "low-tide", name: "Low Tide", detail: "2026, series, 2 seasons", image: "/assets/photos/dawn-1.svg" }, { id: "the-room", name: "The Quiet Room", detail: "2025, film", image: "/assets/photos/noon-2.svg" }, { id: "avenue", name: "Avenue North", detail: "2024, film", image: "/assets/photos/dusk-2.svg" }, { id: "mirror", name: "Mirror Hours", detail: "2026, film", image: "/assets/photos/snow-2.svg" }],
  adventure: [{ id: "ridge", name: "Above the Ridge", detail: "2026, film", image: "/assets/photos/snow-2.svg" }, { id: "canyon", name: "Red Canyon", detail: "2025, series, 1 season", image: "/assets/photos/desert-1.svg" }, { id: "van", name: "Nine Roads", detail: "2023, film", image: "/assets/photos/desert-2.svg" }, { id: "barrel", name: "Inside the Wave", detail: "2026, documentary", image: "/assets/photos/sea-2.svg" }],
  documentary: [{ id: "forest", name: "The Old Forest", detail: "2025, documentary", image: "/assets/photos/forest-1.svg" }, { id: "stars", name: "Dark Sky Country", detail: "2024, documentary", image: "/assets/photos/night-1.svg" }, { id: "kitchen", name: "Service at Seven", detail: "2026, series, 3 seasons", image: "/assets/photos/noon-1.svg" }, { id: "river", name: "Downstream", detail: "2025, documentary", image: "/assets/photos/forest-2.svg" }],
  music: [{ id: "stage", name: "Last Night on Tour", detail: "2026, concert", image: "/assets/photos/night-2.svg" }, { id: "mic", name: "One Take", detail: "2025, series, 2 seasons", image: "/assets/photos/night-1.svg" }, { id: "crowd", name: "Front Row", detail: "2024, concert", image: "/assets/photos/night-2.svg" }, { id: "confetti", name: "Encore", detail: "2023, film", image: "/assets/photos/dawn-2.svg" }],
};

export function StreamingBar({ scrollRef, overlay }: { scrollRef?: RefObject<HTMLElement | null>; overlay?: boolean }) {
  const [value, setValue] = useState("home");
  const [profile, setProfile] = useState("ana");
  return (
    <StreamingNavbar
      logo={<span className="flex items-center gap-2 text-[15px] font-medium"><Mark name="Osprey" className="size-6" /><span className="max-sm:sr-only">Osprey</span></span>} overlay={overlay} scrollRef={scrollRef}
      links={[{ id: "home", label: "Home" }, { id: "films", label: "Films" }, { id: "series", label: "Series" }, { id: "list", label: "My list" }]} value={value} onValueChange={setValue}
      genres={[{ id: "drama", label: "Drama", titles: FILMS.drama }, { id: "adventure", label: "Adventure", titles: FILMS.adventure }, { id: "documentary", label: "Documentary", titles: FILMS.documentary }, { id: "music", label: "Music", titles: FILMS.music }]}
      search={(q) => Object.values(FILMS).flat().filter((t) => `${t.name} ${t.detail}`.toLowerCase().includes(q.toLowerCase()))} onOpen={(t) => toast({ title: `Opens ${t.name}` })}
      profiles={[{ id: "ana", name: "Ana Silva" }, { id: "leo", name: "Leo Park" }, { id: "zoe", name: "Zoe Adams", note: "Kids" }]} profile={profile} onProfileChange={setProfile}
    />
  );
}

export function TravelBar() {
  const [kind, setKind] = useState("stays");
  const [trip, setTrip] = useState<TravelTrip>({ place: null, guests: { adults: 2, children: 0, pets: 0 } });
  return (
    <TravelNavbar
      logo={<span className="flex items-center gap-2 text-[15px] font-medium"><Mark name="Brightside" className="size-5" />Brightside</span>} today={TODAY}
      kinds={[{ id: "stays", label: "Stays" }, { id: "experiences", label: "Experiences" }, { id: "cars", label: "Cars" }]} kind={kind} onKindChange={setKind}
      places={[
        { id: "paris", name: "Paris", detail: "France, 1,240 stays", image: "/assets/photos/dusk-2.svg" },
        { id: "azores", name: "Azores", detail: "Portugal, islands and trails", image: "/assets/photos/sea-2.svg" },
        { id: "dolomites", name: "Dolomites", detail: "Italy, for the mountains", image: "/assets/photos/snow-2.svg" },
        { id: "moab", name: "Moab", detail: "Utah, red rock and open roads", image: "/assets/photos/desert-1.svg" },
        { id: "bled", name: "Lake Bled", detail: "Slovenia, calm water", image: "/assets/photos/snow-1.svg" },
        { id: "biarritz", name: "Biarritz", detail: "France, surf all year", image: "/assets/photos/sea-1.svg" },
      ]}
      guests={[{ id: "adults", label: "Adults", detail: "18 or older" }, { id: "children", label: "Children", detail: "Under 18" }, { id: "pets", label: "Pets", max: 3 }]}
      trip={trip} onTripChange={setTrip} onSearch={() => toast({ title: "Searching", description: "Show the results for this trip here." })} savedCount={4} user={{ name: "Ana Silva" }}
    />
  );
}

export function BankBar() {
  const [account, setAccount] = useState("main");
  const [hidden, setHidden] = useState(false);
  const [tab, setTab] = useState("home");
  return (
    <BankNavbar
      logo={<Mark name="Quarry" className="size-6" />} account={account} onAccountChange={setAccount} hidden={hidden} onHiddenChange={setHidden} total="€58,214.90"
      accounts={[{ id: "main", name: "Main account", number: "4021", balance: 12480.35, currency: "EUR", today: 1850 }, { id: "joint", name: "Joint account", number: "7716", balance: 3206.12, currency: "EUR", today: -84.2 }, { id: "savings", name: "Savings", number: "9930", balance: 36900, currency: "EUR" }, { id: "dollars", name: "Travel", number: "1185", balance: 6120.5, currency: "USD", today: -42 }]}
      tabs={[{ id: "home", label: "Home" }, { id: "payments", label: "Payments", count: 2 }, { id: "cards", label: "Cards" }, { id: "savings", label: "Savings" }, { id: "documents", label: "Documents" }]} tab={tab} onTabChange={setTab}
      actions={[{ id: "send", label: "Send", detail: "To a person or a company", icon: MoneySend01Icon }, { id: "request", label: "Request", detail: "Share a link to be paid", icon: MoneyReceive01Icon }, { id: "between", label: "Between my accounts", detail: "Arrives right away", icon: BankIcon }, { id: "exchange", label: "Exchange", detail: "At the rate of the moment", icon: Exchange01Icon }]}
      onAction={(id) => toast({ title: { send: "Opens a transfer", request: "Opens a request", between: "Opens a move between accounts", exchange: "Opens the exchange" }[id]! })} user={{ name: "Ana Silva" }}
    />
  );
}

const QUOTES: (Omit<Market, "price" | "change" | "high" | "low" | "logo"> & { open: number; last: number })[] = [
  { symbol: "NWND", name: "Northwind", open: 184.2, last: 187.64, volume: "4.2M" },
  { symbol: "HLCN", name: "Halcyon Labs", open: 62.9, last: 61.12, volume: "1.8M" },
  { symbol: "FERN", name: "Fernhill", open: 28.35, last: 28.91, volume: "920K" },
  { symbol: "BRGT", name: "Brightside", open: 113.5, last: 112.08, volume: "2.6M" },
  { symbol: "OSPR", name: "Osprey", open: 305.1, last: 311.46, volume: "3.1M" },
  { symbol: "TIDE", name: "Tidewater", open: 47.8, last: 48.02, volume: "1.1M" },
  { symbol: "QRRY", name: "Quarry", open: 91.25, last: 89.7, volume: "640K" },
  { symbol: "LUMN", name: "Lumen", open: 156.4, last: 160.18, volume: "5.4M" },
];

export function MarketBar() {
  const [market, setMarket] = useState("NWND");
  const [favorites, setFavorites] = useState(["NWND", "OSPR"]);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setTick((n) => n + 1), 1600);
    return () => clearInterval(timer);
  }, []);
  // A smooth, repeatable walk around the last price, in place of a real feed
  const markets: Market[] = QUOTES.map(({ open, last, ...quote }, i) => {
    const price = last * (1 + (Math.sin(tick * 0.9 + i) + Math.sin(tick * 0.37 + i * 2) - Math.sin(i) - Math.sin(i * 2)) * 0.0012);
    return { ...quote, logo: <Mark name={quote.name} />, price, change: (price / open - 1) * 100, high: Math.max(open, last) * 1.008, low: Math.min(open, last) * 0.992 };
  });
  return <MarketNavbar logo={<Mark name="Halcyon Labs" className="size-6" />} markets={markets} market={market} onMarketChange={setMarket} favorites={favorites} onFavoritesChange={setFavorites} latency={38 + (tick % 5) * 3} equity="$24,806.10" onDeposit={() => toast({ title: "Opens a deposit" })} />;
}

export function SocialBar() {
  const [value, setValue] = useState("home");
  const [seen, setSeen] = useState<string[]>([]);
  const [fresh, setFresh] = useState(0);
  useEffect(() => {
    if (fresh >= 12) return;
    const timer = setTimeout(() => setFresh((n) => n + 3), fresh ? 4000 : 1500);
    return () => clearTimeout(timer);
  }, [fresh]);
  const count = (id: string, n: number) => (seen.includes(id) ? 0 : n);
  return (
    <SocialNavbar
      logo={<Mark name="Fernhill" className="size-7" />} value={value} onValueChange={(id) => { setValue(id); setSeen([...seen, id]); }}
      tabs={[{ id: "home", label: "Home", icon: Home01Icon }, { id: "explore", label: "Explore", icon: DiscoverCircleIcon }, { id: "messages", label: "Messages", icon: BubbleChatIcon, count: count("messages", 3) }, { id: "activity", label: "Activity", icon: Notification03Icon, count: count("activity", 128) }]}
      fresh={{ count: value === "home" ? fresh : 0, people: ["Maya Cole", "Omar Haddad", "Chloe Martin"] }} onFresh={() => setFresh(0)}
      onSearch={(q) => toast({ title: `Searching for ${q}` })} onPost={() => toast({ title: "Opens a new post" })} user={{ name: "Ana Silva" }}
    />
  );
}

export function DeliveryBar({ count = 3 }: { count?: number }) {
  const [address, setAddress] = useState("home");
  const [mode, setMode] = useState<"delivery" | "pickup">("delivery");
  const [minutes, setMinutes] = useState(14);
  useEffect(() => {
    if (!minutes) return;
    const timer = setTimeout(() => setMinutes(minutes - 1), 3000);
    return () => clearTimeout(timer);
  }, [minutes]);
  return (
    <DeliveryNavbar
      logo={<Mark name="Brightside" className="size-7" />} address={address} onAddressChange={setAddress} onAddAddress={() => toast({ title: "Opens a new address" })} mode={mode} onModeChange={setMode}
      addresses={[{ id: "home", label: "Home", street: "18 Alder Street", note: "Ring twice" }, { id: "work", label: "Work", street: "240 Canal Road, floor 3", note: "Leave at the desk" }, { id: "parents", label: "Parents", street: "7 Orchard Lane" }]}
      order={{ from: "Saffron Kitchen", steps: ["Confirmed", "Being cooked", "On its way", "Delivered"], step: minutes > 10 ? 1 : minutes ? 2 : 3, minutes, courier: { name: "Omar Haddad", detail: "On a bicycle" } }} onCall={() => toast({ title: "Calling Omar" })}
      basket={{ count, total: `$${(count * 9.5).toFixed(2)}` }} onBasket={() => toast({ title: count ? "Opens your basket" : "Your basket is empty" })} onSearch={(q) => toast({ title: `Searching for ${q}` })}
    />
  );
}

export function CourseBar() {
  const [lesson, setLesson] = useState("contrast");
  const [done, setDone] = useState(["welcome", "seeing", "grid", "type"]);
  return (
    <CourseNavbar
      course="Foundations of interface design" backHref="#" lesson={lesson} onLessonChange={setLesson} done={done} onDoneChange={setDone} streak={12}
      chapters={[
        { title: "Start here", lessons: [{ id: "welcome", title: "What makes a screen clear", minutes: 6 }, { id: "seeing", title: "Learning to see", minutes: 9 }] },
        { title: "Structure", lessons: [{ id: "grid", title: "Grids that bend", minutes: 14 }, { id: "type", title: "A scale for type", minutes: 12 }, { id: "contrast", title: "Contrast without color", minutes: 11 }, { id: "space", title: "Space as a tool", minutes: 8 }] },
        { title: "Behavior", lessons: [{ id: "states", title: "Every state of a button", minutes: 10 }, { id: "motion", title: "Motion with a reason", minutes: 15 }, { id: "project", title: "Project: a settings page", minutes: 30 }] },
      ]}
    />
  );
}

export function NewsBar({ scrollRef, live }: { scrollRef?: RefObject<HTMLElement | null>; live?: { text: string; href: string }[] }) {
  const [section, setSection] = useState("front");
  return (
    <NewsNavbar
      name="The Meridian" date="Monday, December 21" edition="Morning edition" scrollRef={scrollRef} live={live} section={section} onSectionChange={setSection}
      sections={[{ id: "front", label: "Front page" }, { id: "world", label: "World" }, { id: "business", label: "Business" }, { id: "science", label: "Science" }, { id: "culture", label: "Culture" }, { id: "food", label: "Food" }, { id: "opinion", label: "Opinion" }]}
      onSearch={() => toast({ title: "Opens your search" })} subscribe={{ label: "Subscribe", href: "#" }}
    />
  );
}

export function CalendarBar() {
  const [date, setDate] = useState(TODAY);
  const [view, setView] = useState<CalendarView>("week");
  const [shown, setShown] = useState(["work", "personal", "team"]);
  return (
    <CalendarNavbar
      date={date} onDateChange={setDate} today={TODAY} view={view} onViewChange={setView} shown={shown} onShownChange={setShown}
      calendars={[{ id: "work", name: "Work", color: "var(--color-chart-1, hsl(var(--chart-1)))" }, { id: "personal", name: "Personal", color: "var(--color-chart-2, hsl(var(--chart-2)))" }, { id: "team", name: "Product team", color: "var(--color-chart-3, hsl(var(--chart-3)))" }, { id: "holidays", name: "Holidays", color: "var(--color-chart-4, hsl(var(--chart-4)))" }]}
      next={{ title: "Design review", minutes: 8, onJoin: () => toast({ title: "Joining Design review" }) }} onNew={() => toast({ title: "Opens a new event" })}
    />
  );
}
