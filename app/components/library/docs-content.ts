import type { DocPage } from "@/components/lambda/docs-site";

/** Sample docs of a small notifications service that does not exist. */
export const DOCS: { label: string; pages: DocPage[] }[] = [
  { label: "Start", pages: [
    { id: "introduction", title: "Introduction", text: "Pigeon sends the messages of your app: a push on the phone, an email, or a line in Slack. You write the message once.", sections: [
      { title: "How it works", text: ["You send Pigeon an **event**, for example `order.shipped`. Pigeon looks at what each person prefers and picks the right channel.", "If a message cannot be delivered, Pigeon waits, tries again, and then uses the next channel."] },
      { title: "What you need", text: ["An account, a key, and three minutes. The free plan sends 10,000 messages a month and asks for no card."], note: "Already sending messages with another service? You can move **one event at a time**. Both can run together." },
      { title: "Words we use", text: ["The same words are used in the code, in the docs and on the dashboard."], table: { head: ["Word", "What it means"], rows: [["Event", "Something that happened in your app."], ["Person", "Someone who receives messages, known by an `id`."], ["Channel", "Push, email or Slack."], ["Template", "The words of a message, with holes for the details."]] } },
    ] },
    { id: "install", title: "Install", text: "Add the package, give it a key, and check that both can talk.", sections: [
      { title: "Add the package", text: ["Choose the language of your server."], code: [{ label: "TypeScript", code: "npm install @pigeon/node" }, { label: "Python", code: "pip install pigeon" }, { label: "cURL", code: "# Nothing to install\ncurl https://api.pigeon.example/v1/health" }] },
      { title: "Add your key", text: ["Create a key in Settings, then Keys. Keep it on the server: a key inside an app can be read by anyone."], code: [{ label: "TypeScript", code: 'import { Pigeon } from "@pigeon/node";\n\nexport const pigeon = new Pigeon({\n  key: process.env.PIGEON_KEY,\n});' }, { label: "Python", code: 'import os\nfrom pigeon import Pigeon\n\npigeon = Pigeon(key=os.environ["PIGEON_KEY"])' }, { label: "cURL", code: 'export PIGEON_KEY="your key"' }] },
      { title: "Check that it works", text: ["`ping` answers with the name of your workspace."], code: [{ label: "TypeScript", code: "const { workspace } = await pigeon.ping();\nconsole.log(workspace);" }, { label: "Python", code: "print(pigeon.ping().workspace)" }, { label: "cURL", code: 'curl https://api.pigeon.example/v1/ping \\\n  -H "Authorization: Bearer $PIGEON_KEY"' }], note: "An error with the code `401` means that the key was not read. Look for a missing `.env` file first." },
    ] },
    { id: "first-message", title: "Your first message", text: "Send yourself a push, then read what happened to it.", sections: [
      { title: "Send it", text: ["Use your own email as the `id` while you test."], code: [{ label: "TypeScript", code: 'await pigeon.send({\n  event: "order.shipped",\n  to: "ana@example.com",\n  data: { order: "A-1042", day: "Tuesday" },\n});' }, { label: "Python", code: 'pigeon.send(\n    event="order.shipped",\n    to="ana@example.com",\n    data={"order": "A-1042", "day": "Tuesday"},\n)' }, { label: "cURL", code: 'curl https://api.pigeon.example/v1/send \\\n  -H "Authorization: Bearer $PIGEON_KEY" \\\n  -d \'{"event":"order.shipped","to":"ana@example.com"}\'' }] },
      { title: "Read what happened", text: ["Every message keeps its story: sent, delivered, opened. Open it on the dashboard, or ask for it with the `id` you got back."] },
    ] },
  ] },
  { label: "Guides", pages: [
    { id: "channels", title: "Choose a channel", text: "Let people decide, and keep a good order when they have not.", sections: [
      { title: "The order", text: ["Pigeon tries the channels from left to right and stops at the first one that works."], code: [{ label: "TypeScript", code: 'await pigeon.events.update("order.shipped", {\n  channels: ["push", "email"],\n  waitBeforeNext: "10m",\n});' }, { label: "Python", code: 'pigeon.events.update(\n    "order.shipped",\n    channels=["push", "email"],\n    wait_before_next="10m",\n)' }] },
      { title: "Quiet hours", text: ["Between 10 PM and 8 AM in the time zone of the person, messages wait until the morning.", "Set `urgent: true` for the ones that cannot wait, such as a login code."] },
    ] },
    { id: "templates", title: "Write a template", text: "Short words, one idea, and holes for the details.", sections: [
      { title: "Fill the holes", text: ["Names between two braces are replaced by your `data`. If one is missing, the message is **not** sent and you get an error, so nobody reads “Hello {{name}}”."] },
      { title: "Several languages", text: ["Add one version for each language. Pigeon uses the language of the person, then the first version."] },
    ] },
    { id: "retries", title: "When it fails", text: "What Pigeon does alone, and what it leaves to you.", sections: [
      { title: "Tries", text: ["A message is tried five times over one hour. The wait doubles each time."], table: { head: ["Code", "What happened", "What to do"], rows: [["`401`", "The key is wrong", "Create a new key"], ["`404`", "Nobody has this `id`", "Add the person first"], ["`422`", "A detail is missing", "Read `error.field`"], ["`429`", "Too many at once", "Nothing, Pigeon waits for you"]] } },
      { title: "Never twice", text: ["Give each send a `key`. If your server sends the same one again, Pigeon answers with the first message instead of making a second one."], code: [{ label: "TypeScript", code: 'await pigeon.send({\n  key: `shipped-${order.id}`,\n  event: "order.shipped",\n  to: order.email,\n});' }, { label: "Python", code: 'pigeon.send(\n    key=f"shipped-{order.id}",\n    event="order.shipped",\n    to=order.email,\n)' }] },
    ] },
  ] },
  { label: "Reference", pages: [
    { id: "limits", title: "Limits", text: "What each plan can do.", sections: [{ title: "By plan", text: ["Limits start again on the first day of the month."], table: { head: ["Plan", "Messages", "Each second"], rows: [["Free", "10,000", "5"], ["Team", "250,000", "50"], ["Business", "As many as you need", "500"]] } }] },
    { id: "changes", title: "Changes", text: "What is new, and what will stop working one day.", sections: [{ title: "December 2026", text: ["Slack messages can now have buttons.", "`pigeon.people.merge` joins two people who are the same one."] }, { title: "November 2026", text: ["Quiet hours follow the time zone of the phone.", "The old `notify` still works until June 2027. Use `send` instead."] }] },
  ] },
];
