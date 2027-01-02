<div align="center">

<a href="https://lambdaui.shiplog-app.com/components"><img src=".github/assets/cover.png" alt="Lambda UI: free React components and whole app templates" width="100%"></a>

# Lambda UI

**139 components, 100 blocks, 18 pages and 3 full app templates for React. Free, with their source.**

[Browse the library](https://lambdaui.shiplog-app.com/components) · [Templates](https://lambdaui.shiplog-app.com/templates) · [Request a component](https://github.com/NickKengne/lambda-ui-free/issues/new?template=request.yml)

[![Stars](https://img.shields.io/github/stars/NickKengne/lambda-ui-free?style=flat&color=262931)](https://github.com/NickKengne/lambda-ui-free/stargazers)
[![CI](https://github.com/NickKengne/lambda-ui-free/actions/workflows/ci.yml/badge.svg)](https://github.com/NickKengne/lambda-ui-free/actions/workflows/ci.yml)

</div>

Lambda UI goes from a single button to a whole working app. The code is copied into your project, so you own it and can change every line.

## Install an item

In a React project with Tailwind CSS and [shadcn](https://ui.shadcn.com/docs/installation) set up:

```bash
npx shadcn@latest add https://lambdaui.shiplog-app.com/r/button.json
```

```tsx
import { Button } from "@/components/lambda/button";

<Button>Save changes</Button>
```

Swap `button` for any other name. The components an item relies on, and its npm packages, come with it. Every item page on the site has its command, props and source.

## App templates

| Cadence, project tracking | Relay, team messaging | Harbor, store admin |
| --- | --- | --- |
| <img src=".github/assets/cadence.png" alt="Cadence, an issue tracker"> | <img src=".github/assets/relay.png" alt="Relay, a team chat"> | <img src=".github/assets/harbor.png" alt="Harbor, a store dashboard"> |
| `r/cadence.json` | `r/relay.json` | `r/harbor.json` |

## Pages and blocks

| Metrics dashboard | Kanban board | AI chat |
| --- | --- | --- |
| <img src=".github/assets/metrics.png" alt="Metrics dashboard"> | <img src=".github/assets/kanban.png" alt="Kanban board"> | <img src=".github/assets/chat.png" alt="AI chat"> |

## What is inside

- **Components**: buttons, inputs, selects, pickers, overlays, charts, tables, text effects, 3D
- **Blocks**: navbars, sidebars, auth, settings, billing, analytics, AI chat and agents, pricing, marketing sections
- **Pages**: landing pages, dashboards, calendars, inbox, CRM, store, docs
- **Templates**: Cadence, Relay and Harbor

Built with TypeScript, Tailwind CSS 3, Radix UI, Motion and Hugeicons. Light and dark themes.

## Use it with a coding agent

Each item also has a Markdown version with its props, usage and source, for example [`/r/button.md`](https://lambdaui.shiplog-app.com/r/button.md). Lambda UI also has an [MCP server](https://lambdaui.shiplog-app.com/mcp).

## Run this repo

You need Node.js 20.9 or later and pnpm.

```bash
git clone https://github.com/NickKengne/lambda-ui-free.git
cd lambda-ui-free
pnpm install
pnpm dev
```

Open http://localhost:3000. See [CONTRIBUTING.md](CONTRIBUTING.md) for where things are and how to add an item.

## Support the project

If Lambda UI saves you time, a star helps other people find it.

There is also [Lambda UI Pro](https://lambdaui.shiplog-app.com/pricing), with more components, dense pages and landing pages.

## License

Free for personal and commercial projects. You may not redistribute, resell or sublicense the source as a standalone product or library. See the [terms](https://lambdaui.shiplog-app.com/terms).

Brand names and logos belong to their owners.
