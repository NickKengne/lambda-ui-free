# Contributing

Bug reports, fixes and component requests are welcome. For a new component, open an issue first so we can agree on it before you build it.

## Where things are

| Path | Content |
| --- | --- |
| `components/lambda/` | The library: one file per item |
| `lib/library/data*.ts` | Description, props, usage and dependencies of each item |
| `lib/library/catalog.ts` | The groups shown in the sidebar |
| `app/components/library/demos*.tsx` | The live previews |
| `app/r/[file]/` | The shadcn registry (`.json`) and the Markdown version (`.md`) |

## Add or change an item

1. Write the component in `components/lambda/<slug>.tsx`.
2. Describe it in one of the `lib/library/data*.ts` files, with its npm `dependencies` and the Lambda UI items it `requires`.
3. Add its name to a group in `lib/library/catalog.ts`.
4. Add its preview to one of the `demos*.tsx` files.

Every item must install in any shadcn project, on Tailwind 3 and 4:

- **Theme colors.** Use classes such as `bg-chart-1` or `border-border`. In an inline style or an SVG attribute, write `var(--color-border, hsl(var(--border)))`, or `chartColor(index)` from `chart-kit`. `hsl(var(--border))` alone is not valid on Tailwind 4.
- **Radix `asChild`.** Pass it as a spread, `{...slot}`. The shadcn CLI rewrites a plain `asChild` in Base UI projects.
- **The date.** Do not read it while rendering, or do it inside a `Suspense` boundary. New Next.js projects refuse to build otherwise.
- **Reduced motion.** When it shows or hides something, use `useStill` from `use-still`, so the server and the browser agree.

Use the existing color tokens, so light and dark both work. Icons come from Hugeicons. Check the keyboard and reduced motion.

## Before a pull request

```bash
pnpm lint
pnpm build
pnpm typecheck
```

The install commands point to the main Lambda UI site. Set `NEXT_PUBLIC_SITE_URL` to test the registry on your own address.
