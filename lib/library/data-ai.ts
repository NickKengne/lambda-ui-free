import type { LibraryItem, PropRow } from "./data";

const HUGE = ["@hugeicons/react", "@hugeicons/core-free-icons"];
const CLASS: PropRow = ["className", "string", "", "Extra classes on the root."];

const indent = (code: string, by: string) => code.split("\n").map((line) => (line ? by + line : line)).join("\n");
const use = (slug: string, names: string, jsx: string, before = "", inside = "") =>
  `import { ${names} } from "@/components/lambda/${slug}";\n${before ? `${/^import/.test(before) ? "" : "\n"}${before}\n` : ""}\nexport function Example() {\n${inside ? `${indent(inside, "  ")}\n\n` : ""}  return (\n${indent(jsx, "    ")}\n  );\n}`;

/** The same few lines read any endpoint that streams plain text. */
const STREAM = `async function* read(url: string, body: unknown, signal: AbortSignal) {
  const res = await fetch(url, { method: "POST", body: JSON.stringify(body), signal });
  if (!res.ok || !res.body) throw new Error("No answer");
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return;
    yield value;
  }
}`;

export const AI: LibraryItem[] = [
  {
    slug: "ai-kit", name: "AI kit", internal: true, description: "Shared by the AI blocks: reads a stream, shows its text and citations, and compares two texts.", dependencies: HUGE,
    usage: `import { RichText, useReply } from "@/components/lambda/ai-kit";`,
    whenToUse: ["Installed with the AI blocks. Use it to build your own."], props: [], a11y: ["Model output is rendered as text, never as HTML."],
  },
  {
    slug: "ai-chat", name: "AI chat", description: "A whole chat: past conversations, answers that arrive word by word, sources, and a question you can edit.", dependencies: HUGE,
    requires: ["ai-answer", "ai-composer", "ai-kit", "button", "dropdown-menu"],
    usage: use("ai-chat", "AiChat", `<AiChat\n  defaultChats={[{ id: "1", title: "New chat", messages: [] }]}\n  suggestions={["Summarize this week"]}\n  onAsk={(messages, signal) => ({ stream: read("/api/chat", { messages }, signal) })}\n/>`, STREAM),
    whenToUse: ["The main screen of an assistant.", "Next to a document, use the AI side panel."],
    props: [["defaultChats", "{ id, title, messages }[]", "required", "Conversations to start with."], ["onAsk", "(messages, signal) => { stream, sources?, thought? }", "required", "Returns the answer as a stream. Pass the signal to fetch, so Stop works."], ["suggestions", "string[]", "[]", "First questions, while the chat is empty."], ["actions", "ReactNode", "", "Right side of the header."], ["composer", "AiComposer props", "", "Commands, mentions, files, tools."], CLASS],
    a11y: ["Says when it thinks, writes and finishes, without reading every word.", "Follows the answer, unless you scrolled up to read.", "Escape cancels an edit."],
  },
  {
    slug: "ai-composer", name: "AI composer", description: "The prompt field: files, commands with /, mentions with @, and a send button that turns into stop.", dependencies: HUGE,
    usage: use("ai-composer", "AiComposer", `<AiComposer\n  accept="image/*,.pdf"\n  commands={[{ name: "summarize", detail: "Shorten a text" }]}\n  onSend={(text, files) => ask(text, files)}\n/>`),
    whenToUse: ["Any place where people write to a model.", "For a comment to other people, use a Mention input."],
    props: [["onSend", "(text: string, files: File[]) => void", "required", "Called with Enter or the button."], ["busy / onStop", "boolean / () => void", "", "Shows the stop button."], ["commands / mentions", "{ name, detail? }[]", "[]", "Suggested after / and @."], ["accept", "string", "", "File types. Turns on the file button, paste and drop."], ["tools", "ReactNode", "", "Left side of the toolbar."], CLASS],
    a11y: ["Enter sends, Shift and Enter makes a new line.", "Suggestions follow the combobox pattern, with arrows, Enter and Escape."],
  },
  {
    slug: "ai-answer", name: "AI answer", description: "One answer with its sources. Point at a citation and its source lights up, and the other way around.", dependencies: HUGE,
    requires: ["ai-kit", "copy-button", "text-shimmer"],
    usage: use("ai-answer", "AiAnswer", `<AiAnswer\n  text="Annual plans renew once a year. [1]"\n  sources={[{ title: "Billing cycles", site: "Docs", url: "/docs/billing" }]}\n  onFeedback={(vote) => save(vote)}\n/>`),
    whenToUse: ["Search answers, support replies, chat messages.", "It writes nothing itself: feed it with useReply from the AI kit."],
    props: [["text", "string", "required", "Bold, code, lists and [1] citations."], ["status", '"idle" | "thinking" | "writing" | "done" | "stopped" | "error"', '"done"', "Where the answer is."], ["sources", "{ title, site, url?, logo? }[]", "", "In the order of the citations."], ["thought", "string", "", "Folded under one line."], ["followUps / onFollowUp", "string[] / (question) => void", "", "Questions to ask next."], ["onRetry / onFeedback", "() => void / (vote) => void", "", "Shows the matching buttons."], CLASS],
    a11y: ["Citations are links named after their source.", "A citation without a source is not shown."],
  },
  {
    slug: "model-picker", name: "Model picker", description: "Choose a model from a short list, search all the others, and set the effort.", dependencies: ["cmdk", ...HUGE],
    requires: ["ai-kit", "popover", "segmented-control"],
    usage: use("model-picker", "ModelPicker", `<ModelPicker\n  models={[{ id: "claude", name: "Claude Opus 5.5", provider: "Anthropic", note: "Best for long tasks", featured: true }]}\n  value={model}\n  onValueChange={setModel}\n/>`, 'import { useState } from "react";', 'const [model, setModel] = useState("claude");'),
    whenToUse: ["When people really compare models.", "With two choices, use a Segmented control."],
    props: [["models", "{ id, name, provider, note?, featured?, logo? }[]", "required", "Featured ones come first, with their note."], ["value / onValueChange", "string / (id) => void", "required", "The model in use."], ["efforts / effort / onEffortChange", "string[] / string / (effort) => void", "", "Adds the effort setting."], CLASS],
    a11y: ["Opens on the search field, arrows move, Enter picks.", "The button says which model is in use."],
  },
  {
    slug: "agent-memory", name: "Agent memory", description: "What the assistant remembers about you, to search, correct, forget or turn off.", dependencies: HUGE, requires: ["animated-counter", "button", "chip-group", "switch", "undo-toast"],
    usage: use("agent-memory", "AgentMemory", `<>\n  <AgentMemory memories={memories} onMemoriesChange={setMemories} />\n  <Toaster />\n</>`, 'import { useState } from "react";\nimport { Toaster } from "@/components/lambda/toast";', 'const [memories, setMemories] = useState([\n  { id: "1", text: "Works in Lisbon", topic: "Profile", date: "Dec 12" },\n]);'),
    whenToUse: ["Any assistant that keeps facts between chats."],
    props: [["memories", "{ id, text, topic, date }[]", "required", ""], ["onMemoriesChange", "(memories) => void", "required", "After an edit, a removal or an undo."], ["enabled / onEnabledChange", "boolean / (enabled) => void", "true", "The main switch."], CLASS],
    a11y: ["Forget can be undone from an Undo toast, and focus goes to the search field.", "Edit and Forget are named after their memory.", "Escape cancels an edit."],
  },
  {
    slug: "ai-side-panel", name: "AI side panel", description: "An assistant next to a document. It proposes edits as changes you can read, apply and undo.", dependencies: HUGE, requires: ["ai-composer", "ai-kit", "button", "text-shimmer"],
    usage: use("ai-side-panel", "AiSidePanel", `<AiSidePanel\n  title="Refund policy"\n  defaultParagraphs={["We refund any purchase within 14 days."]}\n  onAsk={(question, paragraphs, about, signal) =>\n    fetch("/api/edit", { method: "POST", body: JSON.stringify({ question, paragraphs, about }), signal }).then((r) => r.json())\n  }\n/>`),
    whenToUse: ["Questions and edits about one page.", "To rewrite a passage in place, use AI inline edit."],
    props: [["title", "string", "required", ""], ["defaultParagraphs", "string[]", "required", "The document."], ["onAsk", "(question, paragraphs, about, signal) => Promise<{ text, edit? }>", "required", "An edit names a paragraph and its new text."], ["onParagraphsChange", "(paragraphs) => void", "", "After Apply and Undo."], ["suggestions", "string[]", "[]", "First questions."], CLASS],
    a11y: ["Paragraphs are buttons: point at one with the keyboard.", "Changes are real inserted and deleted text."],
  },
  {
    slug: "ai-inline-edit", name: "AI inline edit", description: "Select a passage, say how it should change, and accept the rewrite word by word.", dependencies: HUGE, requires: ["ai-kit", "button", "kbd"],
    usage: use("ai-inline-edit", "AiInlineEdit", `<AiInlineEdit\n  label="Release note"\n  defaultValue="We have made some changes to the inbox."\n  onRewrite={(passage, instruction, signal) => read("/api/rewrite", { passage, instruction }, signal)}\n/>`, STREAM),
    whenToUse: ["Notes, emails, descriptions.", "It edits plain text. For headings and lists, use a Rich text editor."],
    props: [["label", "string", "required", "Names the text."], ["defaultValue / onValueChange", "string / (text) => void", "", ""], ["onRewrite", "(passage, instruction, signal) => AsyncIterable<string>", "required", "Only gets the selected passage."], ["presets", "string[]", '["Shorter", "Clearer", "Fix the grammar"]', "One click instructions."], CLASS],
    a11y: ["Command or Control and K opens it, Escape leaves without a change.", "When the rewrite is ready, focus goes to Accept."],
  },
  {
    slug: "ai-insight-card", name: "AI insight card", description: "A number that explains itself: the reason in words, and what pushed it up or down.", dependencies: HUGE, requires: ["animated-counter", "ai-kit", "button", "text-shimmer"],
    usage: use("ai-insight-card", "AiInsightCard", `<AiInsightCard\n  label="Trial starts"\n  value="1,284"\n  change={-12.4}\n  period="Last 14 days"\n  values={[96, 104, 99, 101, 72, 70, 78]}\n  drivers={[{ label: "Search ads", impact: -9.1 }]}\n  onExplain={(signal) => read("/api/explain", {}, signal)}\n/>`, STREAM),
    whenToUse: ["The few numbers people always ask about.", "Compute the drivers yourself. Let the model only write the sentence."],
    props: [["label / value / period", "string", "required", ""], ["change", "number", "required", "In percent."], ["lowerIsBetter", "boolean", "false", "Turns the colors around, for churn or delays."], ["values", "number[]", "required", "The chart."], ["notes", "{ at, text }[]", "[]", "Numbered points on the chart, by index."], ["drivers", "{ label, impact }[]", "required", "In points of the change."], ["onExplain", "(signal) => AsyncIterable<string>", "required", ""], CLASS],
    a11y: ["The chart has a summary in words.", "Gains and losses have a sign, a side and a color."],
  },
  {
    slug: "catch-up", name: "Catch up", description: "What happened while you were away, across your apps, most important first.", dependencies: HUGE, requires: ["ai-kit", "button", "segmented-control", "text-shimmer"],
    usage: use("catch-up", "CatchUp", `<CatchUp\n  ranges={["Today", "This week"]}\n  sources={[{ name: "Mail" }, { name: "Issues" }]}\n  onCatchUp={(range, sources, signal) =>\n    fetch("/api/catch-up", { method: "POST", body: JSON.stringify({ range, sources }), signal }).then((r) => r.json())\n  }\n/>`),
    whenToUse: ["The first screen after a break.", "For events as they come, use a Notification center."],
    props: [["ranges", "string[]", "required", "Two or three."], ["sources", "{ name, logo? }[]", "required", "Apps to read. Each can be turned off."], ["onCatchUp", "(range, sources, signal) => Promise<{ id, source, title, detail, needsYou?, href? }[]>", "required", "Most important first."], CLASS],
    a11y: ["Apps are toggle buttons, items are checkboxes.", "The number of items is announced."],
  },
  {
    slug: "ai-feature-launch", name: "AI feature launch", description: "A small card that shows a new feature at work, in two to four steps.", dependencies: ["motion", ...HUGE], requires: ["button"],
    usage: use("ai-feature-launch", "AiFeatureLaunch", `<AiFeatureLaunch\n  label="New in Notes"\n  steps={[\n    { title: "Ask your notes", text: "Get an answer with its source.", demo: <img src="/ask.png" alt="" /> },\n  ]}\n  onFinish={() => open()}\n  onDismiss={() => hide()}\n/>`),
    whenToUse: ["One feature people would not find alone.", "Show it once, then remember that it was closed."],
    props: [["label", "string", "required", "Small line above the title."], ["steps", "{ title, text, demo }[]", "required", "The demo starts again when its step opens."], ["finishLabel", "string", '"Try it"', "Last button."], ["onFinish / onDismiss", "() => void", "required", ""], CLASS],
    a11y: ["It never moves on by itself.", "The demo is decorative: the text has to say it all.", "Each new step is announced."],
  },
  {
    slug: "ai-search-bar", name: "AI search bar", description: "Results as you type, and a short answer above them when you press Tab.", dependencies: HUGE, requires: ["ai-answer", "ai-kit", "kbd"],
    usage: use("ai-search-bar", "AiSearchBar", `<AiSearchBar\n  results={[{ id: "1", group: "Docs", title: "Restore a purchase" }]}\n  onSelect={(result) => open(result.id)}\n  onAsk={(question, signal) => ({ stream: read("/api/ask", { question }, signal) })}\n/>`, STREAM),
    whenToUse: ["Documentation and help centers.", "To run actions, use a Command palette."],
    props: [["results", "{ id, title, detail?, group, keywords? }[]", "required", "Filtered in the browser."], ["onSelect", "(result) => void", "required", ""], ["onAsk", "(question, signal) => { stream, sources? }", "required", "Tab, or Enter when nothing matches."], ["limit", "number", "3", "Results per group."], CLASS],
    a11y: ["Combobox with grouped options.", "Tab asks once, then moves focus again, so nobody gets stuck.", "The Ask button does the same with a click."],
  },
  {
    slug: "ai-setup-wizard", name: "AI setup wizard", description: "Turn on an AI feature in three steps: connect the content, choose who can ask, review.", dependencies: HUGE, requires: ["animated-counter", "ai-kit", "button", "radio-cards"],
    usage: use("ai-setup-wizard", "AiSetupWizard", `<AiSetupWizard\n  title="Workspace answers"\n  sources={[{ id: "wiki", name: "Wiki", detail: "214 pages" }]}\n  access={[{ value: "all", label: "Everyone", description: "All 48 members" }]}\n  onConnect={(id, progress) => sync(id, progress)}\n  onFinish={(setup) => save(setup)}\n/>`),
    whenToUse: ["A feature that needs the content of other apps."],
    props: [["title", "string", "required", ""], ["sources", "{ id, name, detail, logo? }[]", "required", ""], ["onConnect", "(id, progress: (value) => void) => Promise<void>", "required", "Report 0 to 100. Throw if it fails."], ["access", "{ value, label, description? }[]", "required", ""], ["onFinish", "({ sources, access }) => void", "required", ""], CLASS],
    a11y: ["Each step starts at its title.", "Every sync is a real progress bar.", "A failed connection says so next to its app."],
  },
  {
    slug: "lead-scoring", name: "Lead scoring", description: "Leads in order, each with a score you can open and check line by line.", dependencies: HUGE, requires: ["button"],
    usage: use("lead-scoring", "LeadScoring", `<LeadScoring\n  leads={[\n    { id: "1", name: "Ines Roy", company: "Halcyon Labs", reason: "Asked for a quote", base: 40, signals: [{ label: "Opened pricing 4 times", points: 25 }] },\n  ]}\n  onContact={(lead) => write(lead)}\n/>`),
    whenToUse: ["Deciding who to call first.", "Any ranking people should be able to question."],
    props: [["leads", "{ id, name, company, reason, base, signals }[]", "required", "The score is the base plus the points, from 0 to 100."], ["threshold", "number", "70", "From there, a lead is worth a call."], ["onContact", "(lead) => void", "required", ""], CLASS],
    a11y: ["The score is written inside its ring.", "Points have a sign as well as a color."],
  },
];
