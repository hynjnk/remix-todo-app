# Remix Todo App

Simple todo app built with React Router, Drizzle ORM, and Cloudflare Pages + D1.

![Demo](./docs/demo.gif)

## Stack

- [React Router 8](https://reactrouter.com/) in framework mode (formerly Remix)
- Cloudflare [Pages](https://pages.cloudflare.com/) + [D1](https://developers.cloudflare.com/d1/)
- [Drizzle ORM](https://orm.drizzle.team/)
- [remix-auth](https://github.com/sergiodxa/remix-auth) with Discord OAuth
- [Conform](https://conform.guide/) and [Zod](https://zod.dev/)
- [shadcn/ui](https://ui.shadcn.com/) and [Tailwind CSS 4](https://tailwindcss.com/)
- [Vitest](https://vitest.dev/) and [Playwright](https://playwright.dev/) visual regression tests

## Requirements

- Node.js 22.22.2 or newer
- A Discord OAuth application
- A Cloudflare account with a D1 database for deployment

## Development

### Setup Discord OAuth

Go to [the Discord Developer Portal](https://discord.com/developers/applications) and create an application. The client ID and secret are in the OAuth2 tab.

Add these redirect URIs:

- `http://localhost:5173/auth/discord/callback` for `npm run dev`
- `http://localhost:8788/auth/discord/callback` for `npm run preview`

Set `DISCORD_AUTH_CALLBACK_URL` to the matching URL for the server you are running.

### Environment variables and bindings

Copy `.dev.vars.example` to `.dev.vars` and fill in the values.

```sh
cp .dev.vars.example .dev.vars
```

```sh
SESSION_SECRET="YOUR_SESSION_SECRET"
DISCORD_AUTH_CLIENT_ID="YOUR_DISCORD_CLIENT_ID"
DISCORD_AUTH_CLIENT_SECRET="YOUR_DISCORD_CLIENT_SECRET"
DISCORD_AUTH_CALLBACK_URL="http://localhost:5173/auth/discord/callback"
```

Copy `wrangler.toml.example` to `wrangler.toml`. The example uses `database_id = "local"` for local development and preview. Replace it with the real D1 database ID only when you deploy.

```sh
cp wrangler.toml.example wrangler.toml
```

`wrangler.dev.toml` is committed and used by the Vite dev server, local D1 migrations, and type generation. `wrangler.toml` is local and used by the Pages CLI. Keep `database_id = "local"` in both files for local development.

### Install and migrate

```sh
npm install
npm run local:d1:migrations:apply
```

### Start the dev server

```sh
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The Cloudflare Vite plugin runs the app in the Workers runtime with the local D1 binding, so development matches production closely.

### Preview the Pages build

```sh
npm run preview
```

This builds the app, removes the Workers deploy redirect that the Vite plugin writes, and serves the result with `wrangler pages dev` at [http://localhost:8788](http://localhost:8788). The `functions/[[path]].js` shim forwards static assets to Pages and sends app requests to the built React Router worker.

## Tests

```sh
npm test          # Vitest route, action, and component tests
npm run typecheck # wrangler types, React Router typegen, and tsc
npm run lint
npm run format:check
```

Visual regression tests use Playwright:

```sh
npx playwright install chromium
npm run test:visual
```

The visual suite starts an isolated dev server with `wrangler.visual.toml`, seeds a separate local D1 database under `.wrangler/visual-state`, and compares screenshots in `test/visual/visual.spec.ts-snapshots/`. Update the baselines after an intentional UI change:

```sh
npm run test:visual:update
```

The snapshots are generated on Linux with Chromium. Regenerate them on the same platform where CI runs if you add CI.

## Deployment

This project keeps the existing Cloudflare Pages deployment.

For Pages Git integration, set the build command to `npm run build` and the build output directory to `build/client`. Set `NODE_VERSION` to `22.22.2` or newer in the build environment variables. Configure the `DB` D1 binding and the `SESSION_SECRET`, `DISCORD_AUTH_CLIENT_ID`, `DISCORD_AUTH_CLIENT_SECRET`, and `DISCORD_AUTH_CALLBACK_URL` environment variables in the Pages project settings.

For a CLI deploy, fill in a real `database_id` in `wrangler.toml` and run:

```sh
npm run deploy
```

Cloudflare recommends Workers for new projects. This app stays on Pages because that is the existing deployment target.
