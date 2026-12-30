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

Use the existing color tokens, so light and dark both work. Icons come from Hugeicons. Check the keyboard and reduced motion.

## Before a pull request

```bash
pnpm lint
pnpm build
pnpm typecheck
```

The install commands point to the main Lambda UI site. Set `NEXT_PUBLIC_SITE_URL` to test the registry on your own address.
