"use client";

import { useEffect, useRef, useState, type ComponentType } from "react";
import { AgentMemory } from "@/components/lambda/agent-memory";
import { AiAnswer } from "@/components/lambda/ai-answer";
import { AiChat } from "@/components/lambda/ai-chat";
import { AiComposer } from "@/components/lambda/ai-composer";
import { AiFeatureLaunch } from "@/components/lambda/ai-feature-launch";
import { AiInlineEdit } from "@/components/lambda/ai-inline-edit";
import { AiInsightCard } from "@/components/lambda/ai-insight-card";
import { useReply, type Source } from "@/components/lambda/ai-kit";
import { AiSearchBar } from "@/components/lambda/ai-search-bar";
import { AiSetupWizard } from "@/components/lambda/ai-setup-wizard";
import { AiSidePanel } from "@/components/lambda/ai-side-panel";
import { BrandLogo } from "@/components/lambda/brand-logo";
import { Button } from "@/components/lambda/button";
import { CatchUp } from "@/components/lambda/catch-up";
import { LeadScoring, type Lead } from "@/components/lambda/lead-scoring";
import { ModelPicker, type Model } from "@/components/lambda/model-picker";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Stands for a model: the same text every time, one word at a time. */
async function* say(text: string, first = 700, pace = 28) {
  await wait(first);
  for (const word of text.match(/\s*\S+/g) ?? []) {
    yield word;
    await wait(pace);
  }
}

const CLAUDE = <BrandLogo brand="claude" />;
const OPENAI = <BrandLogo brand="openai" />;
const MODELS: Model[] = [
  { id: "claude-opus", name: "Claude Opus 5.5", provider: "Anthropic", note: "Long and careful work", featured: true, logo: CLAUDE },
  { id: "claude-haiku", name: "Claude Haiku 5.5", provider: "Anthropic", note: "Fast, for everyday questions", featured: true, logo: CLAUDE },
  { id: "gpt-5", name: "GPT-5", provider: "OpenAI", note: "Another opinion", featured: true, logo: OPENAI },
  { id: "claude-sonnet", name: "Claude Sonnet 5.5", provider: "Anthropic", logo: CLAUDE },
  { id: "gemini-pro", name: "Gemini 2.5 Pro", provider: "Google", logo: <BrandLogo brand="gemini" /> },
  { id: "mistral-large", name: "Mistral Large", provider: "Mistral", logo: <BrandLogo brand="mistral" /> },
];

function Picker({ efforts }: { efforts?: boolean }) {
  const [model, setModel] = useState("claude-opus");
  const [effort, setEffort] = useState("Medium");
  return <ModelPicker models={MODELS} value={model} onValueChange={setModel} {...(efforts && { efforts: ["Low", "Medium", "High"], effort, onEffortChange: setEffort })} />;
}

const STORE: Source[] = [
  { title: "Restoring purchases", site: "Apple", logo: <BrandLogo brand="apple" /> },
  { title: "Why a restore finds nothing", site: "GitHub", logo: <BrandLogo brand="github" /> },
  { title: "Purchases made on another account", site: "Stack Overflow", logo: <BrandLogo brand="stackoverflow" /> },
];
const RESTORE = "A restore asks the store which purchases belong to the account **signed in on the phone**, not to the account in your app. [1]\n\n1. Check the store account in the phone settings.\n2. Open the paywall and tap **Restore**.\n3. If nothing comes back, the purchase was made with another account. [2][3]\n\nIn your code, always call `restore()` from a button. Asking on launch shows a sign in window that nobody expects.";
const THOUGHT = "The question is about a purchase missing after a new phone. Two cases look the same to the user: another store account, or a restore that was never asked. I start with the account, since it explains most of these messages.";

const ANSWERS = [
  { text: "Send it on **Tuesday morning**. Your last four notes got the most opens between 9 and 10, and Monday's inbox is the fullest of the week.\n\n- Keep one subject per note.\n- Put the change in the first sentence.", thought: "I compared the open rates of the last four release notes by day and hour." },
  { text: "Here is a shorter one:\n\n```\nOffline mode is here.\nSaved templates now open without a network.\n```\n\nIt says what changed, then what people can do with it.", thought: "The first draft had three ideas. I kept the one people asked for." },
];

function ChatDemo() {
  return (
    <AiChat
      className="max-w-3xl"
      defaultChats={[
        { id: "1", title: "Purchase not restored", messages: [{ from: "me", text: "A customer changed phones and lost their lifetime license. What should I tell them?" }, { from: "ai", text: RESTORE, sources: STORE, thought: THOUGHT }] },
        { id: "2", title: "Names for the new plan", messages: [{ from: "me", text: "Three names for a yearly plan?" }, { from: "ai", text: "- **Yearly**: says it all.\n- **Studio**: if it is made for teams.\n- **Plus**: if there is a free plan below it." }] },
      ]}
      suggestions={["When should I send the release note?", "Shorten my announcement"]}
      actions={<Picker />}
      composer={{ accept: "image/*,.pdf,.txt", commands: COMMANDS, placeholder: "Reply" }}
      onAsk={(messages) => {
        const answer = ANSWERS[Math.floor((messages.length - 1) / 2) % ANSWERS.length];
        return { stream: say(answer.text), thought: answer.thought };
      }}
    />
  );
}

const COMMANDS = [{ name: "summarize", detail: "Shorten a text" }, { name: "translate", detail: "Into another language" }, { name: "review", detail: "Look for mistakes" }];

function ComposerDemo() {
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <AiComposer
      className="max-w-lg"
      accept="image/*,.pdf,.txt"
      placeholder="Ask anything. Try / or @"
      commands={COMMANDS}
      mentions={[{ name: "Ana Silva", detail: "Mobile" }, { name: "Leo Park", detail: "Web" }, { name: "Maya Cole", detail: "Design" }]}
      tools={<Picker efforts />}
      busy={busy}
      onStop={() => { clearTimeout(timer.current); setBusy(false); }}
      onSend={() => { setBusy(true); timer.current = setTimeout(() => setBusy(false), 2500); }}
    />
  );
}

function AnswerDemo() {
  const reply = useReply();
  const idle = reply.status === "idle";
  return (
    <div className="w-full max-w-xl rounded-xl border border-border bg-background p-4">
      <p className="mb-3 text-sm font-medium text-foreground">Why does restore find nothing?</p>
      <AiAnswer text={idle ? RESTORE : reply.text} status={idle ? "done" : reply.status} sources={STORE} thought={THOUGHT} onFeedback={() => {}} onRetry={() => reply.start(() => say(RESTORE))} followUps={["How do I test a restore?", "Can I refund from my own screen?"]} onFollowUp={() => reply.start(() => say(RESTORE))} />
    </div>
  );
}

function MemoryDemo() {
  const [on, setOn] = useState(true);
  const [memories, setMemories] = useState([
    { id: "1", text: "Prefers short answers, with the code first", topic: "Style", date: "Dec 19" },
    { id: "2", text: "Works on the Lambda mobile app, built with Expo", topic: "Work", date: "Dec 16" },
    { id: "3", text: "Reviews releases with Maya on Thursdays", topic: "Work", date: "Dec 11" },
    { id: "4", text: "Lives in Lisbon and travels often", topic: "Profile", date: "Dec 2" },
    { id: "5", text: "Writes to customers in French and English", topic: "Style", date: "Nov 24" },
  ]);
  return <AgentMemory className="max-w-md" memories={memories} onMemoriesChange={setMemories} enabled={on} onEnabledChange={setOn} />;
}

const POLICY = [
  "We offer refunds on purchases that have been made within a period of 14 days, provided that the request is sent by email.",
  "After 14 days, we cannot refund a license, but we will always help you solve the problem that made you ask.",
  "Refunds are paid back to the card you used. Banks take 5 to 10 days to show them.",
];

const REWRITES: Record<string, string> = {
  Shorter: "The inbox is faster and swiping now archives a message.",
  Clearer: "The inbox opens faster, and you can now swipe a message to archive it.",
};

const DIGEST = [
  { id: "1", source: "Linear", title: "The paywall fix needs your review", detail: "Ana finished it on Friday. It holds back version 2.4.", needsYou: true },
  { id: "2", source: "Gmail", title: "Northwind asks for ten more seats", detail: "They would like the quote before the end of the month.", needsYou: true },
  { id: "3", source: "Slack", title: "The team chose the new icon", detail: "Version B, after a vote of 7 to 2." },
  { id: "4", source: "Linear", title: "Cold start is down to 0.9 seconds", detail: "Tom removed two libraries. Nothing for you to do." },
];

function LaunchDemo() {
  const [state, setState] = useState<"open" | "tried" | "closed">("open");
  const bubble = "rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground";
  const enter = "fill-mode-backwards animate-in fade-in-0 slide-in-from-bottom-1 duration-500 motion-reduce:animate-none";
  if (state !== "open") return <div className="grid justify-items-center gap-3 text-[13px] text-muted-foreground"><p>{state === "tried" ? "This is where your feature opens." : "Closed. Remember it, so it stays closed."}</p><Button variant="secondary" size="sm" onClick={() => setState("open")}>Show it again</Button></div>;
  return (
    <AiFeatureLaunch
      className="max-w-[340px]"
      label="New in Notes"
      onDismiss={() => setState("closed")}
      onFinish={() => setState("tried")}
      steps={[
        { title: "Ask your notes", text: "Write a question and get an answer from what you already wrote.", demo: <div className="grid w-full max-w-60 gap-2"><p className={`${bubble} ml-auto bg-muted ${enter}`}>When is the launch?</p><p className={`${bubble} mr-auto ${enter} [animation-delay:600ms]`}>January 12, after the review.</p></div> },
        { title: "Every answer has a source", text: "Open the note behind an answer in one click.", demo: <div className={`${bubble} w-full max-w-60 p-0 ${enter}`}><p className="px-3 py-2">January 12, after the review.</p><p className={`border-t border-border px-3 py-2 text-muted-foreground ${enter} [animation-delay:500ms]`}>Launch plan, line 14</p></div> },
        { title: "Your notes stay yours", text: "They are never used to train a model. You can turn this off at any time.", demo: <div className={`${bubble} flex w-full max-w-60 items-center justify-between ${enter}`}>Train on my notes<span className="flex h-4 w-7 items-center rounded-full bg-foreground/20 p-0.5"><span className="size-3 rounded-full bg-background" /></span></div> },
      ]}
    />
  );
}

const RESULTS = [
  { id: "restore", group: "Docs", title: "Restore a purchase", detail: "Billing", keywords: "license lost phone" },
  { id: "refund", group: "Docs", title: "Refund a customer", detail: "Billing", keywords: "money back" },
  { id: "offline", group: "Docs", title: "Open templates offline", detail: "Templates" },
  { id: "northwind", group: "Customers", title: "Northwind", detail: "10 seats", keywords: "purchase license" },
  { id: "halcyon", group: "Customers", title: "Halcyon Labs", detail: "4 seats", keywords: "purchase license" },
  { id: "142", group: "Issues", title: "Paywall flashes before prices load", detail: "LAM-142", keywords: "purchase" },
  { id: "143", group: "Issues", title: "Explain how to restore a purchase", detail: "LAM-143" },
];

function SearchDemo() {
  const [opened, setOpened] = useState("");
  return (
    <div className="grid w-full max-w-lg gap-3">
      <AiSearchBar results={RESULTS} onSelect={(r) => setOpened(r.title)} onAsk={() => ({ stream: say("Ask the customer to sign in with the store account they bought with, then tap **Restore** on the paywall. [1] If nothing comes back, the purchase belongs to another account. [2]"), sources: STORE.slice(0, 2) })} />
      <p role="status" className="h-5 text-center text-xs text-muted-foreground">{opened && `Opens ${opened}`}</p>
    </div>
  );
}

const LEADS: Lead[] = [
  { id: "1", name: "Ines Roy", company: "Halcyon Labs", reason: "Read the pricing page four times this week", base: 40, signals: [{ label: "Opened pricing 4 times", points: 25 }, { label: "Team of 12, like your best customers", points: 18 }, { label: "Replied to the last email", points: 9 }] },
  { id: "2", name: "Sam Fox", company: "Osprey", reason: "Asked for a quote, but the budget is small", base: 40, signals: [{ label: "Asked for a quote", points: 30 }, { label: "Already uses Expo", points: 12 }, { label: "Budget under $200", points: -8 }] },
  { id: "3", name: "Tom Reed", company: "Fernhill", reason: "Right kind of company, quiet since November", base: 40, signals: [{ label: "Same field as three customers", points: 16 }, { label: "No visit in 30 days", points: -10 }] },
  { id: "4", name: "Maya Cole", company: "Brightside", reason: "Student project", base: 40, signals: [{ label: "Installed two components", points: 8 }, { label: "Personal email address", points: -20 }] },
];

const DEMOS: Record<string, ComponentType> = {
  "ai-chat": ChatDemo,
  "ai-composer": ComposerDemo,
  "ai-answer": AnswerDemo,
  "model-picker": () => <Picker efforts />,
  "agent-memory": MemoryDemo,
  "ai-side-panel": () => (
    <AiSidePanel
      className="max-w-3xl" title="Refund policy" defaultParagraphs={POLICY} suggestions={["Make the first paragraph simpler", "How long does a refund take?"]}
      onAsk={async (question, paragraphs, about) => {
        await wait(1100);
        if (/how long|when/i.test(question)) return { text: "Five to ten days, once the request is accepted. It is in the third paragraph." };
        return about === 1 || (about === null && /second|after/i.test(question))
          ? { text: "I made it warmer and cut a few words.", edit: { paragraph: 1, text: "After 14 days we cannot refund a license, but we will always help you solve the problem." } }
          : about === 2 ? { text: "This one is already clear. I would leave it." }
          : { text: "Same rule, in half the words.", edit: { paragraph: 0, text: "We refund any purchase made within 14 days. Send the request by email." } };
      }}
    />
  ),
  "ai-inline-edit": () => (
    <AiInlineEdit
      className="max-w-lg" label="Release note"
      defaultValue={"Version 2.4\n\nThe inbox has been improved so that it is now faster, and it is also possible to swipe in order to archive a message.\n\nThank you to everyone who tested it."}
      onRewrite={(passage, how) => say(passage.includes("inbox") ? `${REWRITES[how] ?? REWRITES.Clearer}${passage.endsWith("\n") ? "\n\n" : ""}` : passage, 600, 45)}
    />
  ),
  "ai-insight-card": () => (
    <AiInsightCard
      className="max-w-sm" label="Trial starts" value="1,284" change={-12.4} period="Last 14 days, against the 14 before"
      values={[96, 104, 99, 108, 112, 101, 106, 72, 70, 74, 78, 84, 88, 92]}
      notes={[{ at: 7, text: "Search ads stopped for three days" }, { at: 11, text: "Ads are back" }]}
      drivers={[{ label: "Search ads", impact: -14.2 }, { label: "App Store search", impact: -1.5 }, { label: "Shared links", impact: 3.3 }]}
      onExplain={() => say("Trials fell because **search ads stopped** on December 14, when the card on file expired. They came back three days later, and starts are close to normal again.")}
    />
  ),
  "catch-up": () => <CatchUp className="max-w-lg" ranges={["Today", "This week"]} sources={[{ name: "Gmail", logo: <BrandLogo brand="gmail" /> }, { name: "Linear", logo: <BrandLogo brand="linear" /> }, { name: "Slack", logo: <BrandLogo brand="slack" /> }]} onCatchUp={async (range, sources) => { await wait(1200); return DIGEST.filter((d) => sources.includes(d.source)).slice(0, range === "Today" ? 2 : 4); }} />,
  "ai-feature-launch": LaunchDemo,
  "ai-search-bar": SearchDemo,
  "ai-setup-wizard": () => (
    <AiSetupWizard
      className="max-w-md" title="Workspace answers"
      sources={[{ id: "wiki", name: "Notion", detail: "214 pages", logo: <BrandLogo brand="notion" /> }, { id: "drive", name: "Google Drive", detail: "Documents and slides", logo: <BrandLogo brand="google-drive" /> }, { id: "help", name: "Zendesk", detail: "68 articles", logo: <BrandLogo brand="zendesk" /> }]}
      access={[{ value: "all", label: "Everyone", description: "All 48 members of the workspace" }, { value: "team", label: "Support and Product", description: "19 people" }, { value: "me", label: "Only me", description: "To try it first" }]}
      onConnect={async (_, progress) => { for (let n = 0; n <= 100; n += 9) { progress(n); await wait(140); } }}
      onFinish={() => {}}
    />
  ),
  "lead-scoring": () => <LeadScoring className="max-w-md" leads={LEADS} onContact={() => {}} />,
};

/** Loaded on demand by demo.tsx. */
export default function AiDemo({ slug }: { slug: string }) {
  const Component = DEMOS[slug];
  return Component ? <Component /> : null;
}
