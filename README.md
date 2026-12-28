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
| `pnpm typecheck`  | Generate Worker types and run the type-check |
| `pnpm run deploy` | Build and deploy to Cloudflare Workers       |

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
