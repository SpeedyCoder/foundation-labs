# Foundation Labs

Monorepo for foundation labs.

A Next.js App Router app, built with [vinext](https://vinext.dev) (the Next.js
API on Vite) and hosted on Cloudflare Workers.

## Setup

Requires the Node.js version in `.nvmrc` and the pnpm version in `package.json`.

```sh
nvm install
npm install --global pnpm
pnpm install
```

## Scripts

| Command           | Purpose                                      |
| ----------------- | -------------------------------------------- |
| `pnpm dev`        | Start the dev server                         |
| `pnpm build`      | Build the Worker and prerender all routes    |
| `pnpm start`      | Preview the built Worker locally             |
| `pnpm lint`       | Run ESLint                                   |
| `pnpm test`       | Run the unit tests                           |
| `pnpm typecheck`  | Generate Worker types and run the type-check |
| `pnpm run deploy` | Build and deploy to Cloudflare Workers       |

## Adding a tool

1. Add it to `tools` in `src/lib/tools.ts`. The home page, the sitemap, the page
   metadata and the links between tools all come from that list.
2. Add `src/app/(tools)/<slug>/page.tsx`, which exports
   `toolMetadata("<slug>")` as its `metadata` and renders a `ToolPage`.

Tools run in the browser only. Do not send what people enter to a server.

## Deploying

The Worker is configured in `cloudflare.config.ts`. Sign in once, then deploy:

```sh
pnpm exec cf auth login
pnpm run deploy
```

In CI, set `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` instead of signing
in.

To deploy on push with [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/),
connect the repository to the `foundation-labs` Worker and set:

- Build command: empty
- Deploy command: `pnpm run deploy`
- Preview command: `pnpm exec vinext-cloudflare previews deploy`
