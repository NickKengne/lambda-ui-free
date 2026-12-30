<a href="https://lambdaui.shiplog-app.com"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/cover-dark.png"><img src=".github/assets/cover-light.png" alt="Lambda UI, free React components, blocks, pages and app templates" width="100%"></picture></a>

<h1 align="center">Lambda UI</h1>

<p align="center">Free React components, blocks, pages and app templates.<br>Install the source with one command, then make it yours.</p>

<p align="center">
<a href="https://lambdaui.shiplog-app.com/components"><b>Browse the library</b></a> &nbsp;·&nbsp;
<a href="https://lambdaui.shiplog-app.com/templates">Templates</a> &nbsp;·&nbsp;
<a href="https://lambdaui.shiplog-app.com/mcp">MCP server</a> &nbsp;·&nbsp;
<a href="CONTRIBUTING.md">Contributing</a>
</p>

<p align="center">
<a href="https://github.com/NickKengne/lambda-ui-free/stargazers"><img src="https://img.shields.io/github/stars/NickKengne/lambda-ui-free?style=flat&label=stars&labelColor=262931&color=555a66" alt="GitHub stars"></a>
<a href="https://github.com/NickKengne/lambda-ui-free/actions/workflows/ci.yml"><img src="https://github.com/NickKengne/lambda-ui-free/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
</p>

## Quick start

You need a React project with Tailwind CSS and [shadcn](https://ui.shadcn.com/docs/installation) set up.

```bash
npx shadcn@latest add https://lambdaui.shiplog-app.com/r/button.json
```

```tsx
import { Button } from "@/components/lambda/button";

export function SaveBar() {
  return <Button>Save changes</Button>;
}
```

To install something else, replace `button` with its name. The npm packages and Lambda UI components it needs are installed too.

## Library

| | Items | What you get |
| :-- | --: | :-- |
| [**Components**](https://lambdaui.shiplog-app.com/components) | 137 | Buttons, inputs, pickers, overlays, charts, tables, text effects, 3D |
| [**Blocks**](https://lambdaui.shiplog-app.com/blocks) | 88 | Sidebars, auth, settings, billing, analytics, AI chat, agents, marketing |
| [**Pages**](https://lambdaui.shiplog-app.com/pages) | 16 | Dashboards, calendars, inbox, CRM, store, docs |
| [**Templates**](https://lambdaui.shiplog-app.com/templates) | 3 | Project tracking, team messaging, store admin |

Written in TypeScript with Tailwind CSS 3, Radix UI, Motion and Hugeicons. Every item comes in light and dark.

## Templates

<a href="https://lambdaui.shiplog-app.com/templates/cadence"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/cadence-dark.png"><img src=".github/assets/cadence-light.png" alt="Cadence, a project tracking app with issues grouped by status" width="100%"></picture></a>

**Cadence**, project tracking

```bash
npx shadcn@latest add https://lambdaui.shiplog-app.com/r/cadence.json
```

<table>
<tr>
<td width="50%" valign="top">
<a href="https://lambdaui.shiplog-app.com/templates/relay"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/relay-dark.png"><img src=".github/assets/relay-light.png" alt="Relay, a team messaging app" width="100%"></picture></a>
<br><b>Relay</b><br>Team messaging: <code>r/relay.json</code>
</td>
<td width="50%" valign="top">
<a href="https://lambdaui.shiplog-app.com/templates/harbor"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/harbor-dark.png"><img src=".github/assets/harbor-light.png" alt="Harbor, a store admin app" width="100%"></picture></a>
<br><b>Harbor</b><br>Store admin: <code>r/harbor.json</code>
</td>
</tr>
</table>

## Pages

<table>
<tr>
<td width="50%" valign="top">
<a href="https://lambdaui.shiplog-app.com/pages/metrics-dashboard"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/metrics-dashboard-dark.png"><img src=".github/assets/metrics-dashboard-light.png" alt="Metrics dashboard with a visitors chart" width="100%"></picture></a>
<br><b>Metrics dashboard</b><br><code>r/metrics-dashboard.json</code>
</td>
<td width="50%" valign="top">
<a href="https://lambdaui.shiplog-app.com/pages/week-calendar"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/week-calendar-dark.png"><img src=".github/assets/week-calendar-light.png" alt="Week calendar with events" width="100%"></picture></a>
<br><b>Week calendar</b><br><code>r/week-calendar.json</code>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://lambdaui.shiplog-app.com/pages/kanban-board"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/kanban-board-dark.png"><img src=".github/assets/kanban-board-light.png" alt="Kanban board with four columns" width="100%"></picture></a>
<br><b>Kanban board</b><br><code>r/kanban-board.json</code>
</td>
<td width="50%" valign="top">
<a href="https://lambdaui.shiplog-app.com/pages/inbox-triage"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/inbox-triage-dark.png"><img src=".github/assets/inbox-triage-light.png" alt="Mail inbox with an open message" width="100%"></picture></a>
<br><b>Inbox triage</b><br><code>r/inbox-triage.json</code>
</td>
</tr>
</table>

[See all 16 pages](https://lambdaui.shiplog-app.com/pages)

## Use it with your coding agent

Connect the MCP server, and your agent can search the library and read the source of each free item.

```bash
claude mcp add --transport http lambda-ui https://lambdaui.shiplog-app.com/api/mcp
```

[Setup for Cursor, VS Code, Codex and Gemini CLI](https://lambdaui.shiplog-app.com/mcp). Each item is also available as Markdown, for example [`button.md`](https://lambdaui.shiplog-app.com/r/button.md).

## Local development

You need Node.js 20.9 or later and [pnpm](https://pnpm.io/installation).

```bash
git clone https://github.com/NickKengne/lambda-ui-free.git
cd lambda-ui-free
pnpm install
pnpm dev
```

Then open [localhost:3000](http://localhost:3000).

## Contributing

Bug reports, fixes and ideas are welcome. Read the [contributing guide](CONTRIBUTING.md), [report a bug](https://github.com/NickKengne/lambda-ui-free/issues/new?template=bug.yml) or [request a component](https://github.com/NickKengne/lambda-ui-free/issues/new?template=request.yml).

If Lambda UI is useful to you, a star helps other developers find it.

## Lambda UI Pro

[Lambda UI Pro](https://lambdaui.shiplog-app.com/pricing) adds more advanced components, dense product pages and landing pages.

## License

Free for personal and commercial projects. You may not redistribute, resell or sublicense the source as a standalone product or library. Read the [terms](https://lambdaui.shiplog-app.com/terms).

Brand names and logos belong to their owners.
