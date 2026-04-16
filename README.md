# Price Watcher Monorepo

Monorepo scaffold optimized for long-term maintainability:

- `apps/web`: Next.js App Router frontend
- `apps/api`: NestJS HTTP API
- `apps/worker`: NestJS background worker/scheduler
- `packages/db`: Prisma schema + generated DB client wrapper
- `packages/shared`: framework-agnostic shared types/schemas/constants
- `packages/scrapers`: reusable scraper adapters + registry

## Quick start

```bash
pnpm install
pnpm dev
```

## Workspace scripts

- `pnpm dev` - runs all `dev` tasks through Turborepo
- `pnpm build` - builds all packages/apps in dependency order
- `pnpm lint` - runs lint tasks across workspace
- `pnpm typecheck` - TypeScript checks across workspace
- `pnpm test` - runs test tasks across workspace

## Architecture rules

1. Keep business logic out of controllers/pages.
2. Keep scraping isolated in `packages/scrapers`.
3. Only put truly shared, framework-agnostic code in `packages/shared`.
4. Prefer feature-first folders in NestJS modules and frontend features.