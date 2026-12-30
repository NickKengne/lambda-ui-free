import type { LibraryItem } from "./data";

export const ARC: LibraryItem[] = [
  {
    slug: "relay", name: "Relay", description: "Team messaging: channels and direct messages, threads in a side panel, reactions that count, saved messages, mentions, someone typing back, unread lines, and a huddle with live voices.", dependencies: ["motion", "@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["animated-counter", "avatar", "page-kit", "toast"],
    usage: `import { Relay } from "@/components/lambda/relay";

export function Example() {
  return (
    <Relay workspace={{ name: "Northwind", logo: <img src="/logo.svg" alt="" /> }} me="Ana Silva" presence={presence} conversations={conversations} />
  );
}`,
    whenToUse: ["Start a chat product, a community app, or messaging inside your tool.", "Swap the answers for your realtime backend."],
    props: [
      ["workspace", "{ name: string; logo: React.ReactNode }", "required", "Name and logo of the workspace."],
      ["me", "string", "required", "Who is signed in."],
      ["presence", "Record<string, \"online\" | \"away\" | \"offline\">", "required", "Status of each person."],
      ["conversations", "RelayConversation[]", "required", "Channels and direct messages with their messages."],
      ["answers", "string[]", "4 short lines", "What teammates answer in the preview."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["New messages are announced politely, and message actions also appear on keyboard focus.", "Enter sends and Shift Enter adds a line."],
  },
  {
    slug: "harbor", name: "Harbor", description: "A store admin: an overview with rolling numbers, sales against last month and best sellers, orders to fulfill or refund with a timeline, products with stock and prices, and customers with what they spent.", dependencies: ["motion", "@hugeicons/react", "@hugeicons/core-free-icons"],
    requires: ["animated-counter", "avatar", "line-chart", "page-kit", "segmented-control", "sparkline", "switch", "toast", "undo-toast"],
    usage: `import { Harbor } from "@/components/lambda/harbor";

export function Example() {
  return <Harbor store={{ name: "Harbor Home", logo: <img src="/logo.svg" alt="" /> }} me="Ana Silva" orders={orders} products={products} revenue={revenue} visits={41200} />;
}`,
    whenToUse: ["Start a commerce back office, a marketplace seller tool or an inventory app."],
    props: [
      ["store", "{ name: string; logo: React.ReactNode }", "required", "Name and logo of the store."],
      ["me", "string", "required", "Who is signed in."],
      ["orders", "HarborOrder[]", "required", "Orders, newest first, with lines and events."],
      ["products", "HarborProduct[]", "required", "Products with price, stock, image and recent sales."],
      ["revenue", "{ current: number[]; previous: number[]; labels: string[] }", "required", "Revenue per day for two periods of 30 days."],
      ["visits", "number", "required", "Visits in the last 30 days, for the conversion rate."],
      ["currency", "string", "\"USD\"", "Currency of the amounts."],
      ["className", "string", "", "Extra classes on the root."],
    ],
    a11y: ["Rows open with a button inside, and panels close with Escape.", "Refunds can be undone."],
  },
];
