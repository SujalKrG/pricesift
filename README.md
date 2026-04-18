# 🚀 PriceSift

> Intelligent price tracking, alerting, and product monitoring platform.

<p align="center">
  <img src="https://img.shields.io/badge/Monorepo-Turborepo-black?style=for-the-badge&logo=turbo" />
  <img src="https://img.shields.io/badge/Frontend-Next.js-000000?style=for-the-badge&logo=nextdotjs" />
  <img src="https://img.shields.io/badge/Backend-NestJS-E0234E?style=for-the-badge&logo=nestjs" />
  <img src="https://img.shields.io/badge/Database-PostgreSQL-316192?style=for-the-badge&logo=postgresql" />
  <img src="https://img.shields.io/badge/ORM-Prisma-2D3748?style=for-the-badge&logo=prisma" />
</p>

## ✨ Overview

**PriceSift** is a full-stack price intelligence platform built to:

- 📉 track product prices over time
- 🔔 trigger smart alerts on price drops and targets
- 🤖 run automated scraping and sync pipelines
- 📊 provide a premium dashboard for analysis
- 📩 deliver notifications through Telegram

Built with long-term scalability and maintainability in mind.

## 🧱 Monorepo Structure

```bash
.
├── apps/
│   ├── web/        # 🌐 Next.js App Router frontend
│   ├── api/        # ⚙️ NestJS REST API
│   └── worker/     # 🔄 Background jobs & schedulers
│
├── packages/
│   ├── db/         # 🗄 Prisma schema + DB client
│   ├── shared/     # 📦 Shared types, constants, schemas
│   └── scrapers/   # 🕷 Scraper adapters + registry
│
├── infra/          # 🐳 Docker, Nginx, deployment configs
└── scripts/        # 🛠 Dev & utility scripts
```

## ⚡ Tech Stack

### Frontend

- Next.js (App Router, SSR + RSC)
- Tailwind CSS
- Component-driven architecture

### Backend

- NestJS
- Prisma ORM
- PostgreSQL

### Worker System

- Scheduled sync jobs
- Snapshot generation
- Alert evaluation engine

### Infrastructure

- pnpm workspaces
- Turborepo
- Docker-ready deployment

## 🚀 Quick Start

```bash
pnpm install
pnpm dev
```

## 🧪 Workspace Commands

- `pnpm dev` — run all apps in development mode
- `pnpm build` — build all apps and packages
- `pnpm typecheck` — run TypeScript checks
- `pnpm lint` — lint the workspace
- `pnpm test` — run test suites

## 🧠 Architecture Rules

1. Keep business logic out of controllers and pages.
2. Keep scraping isolated in `packages/scrapers`.
3. Only place truly shared, framework-agnostic code in `packages/shared`.
4. Prefer feature-first folders in both backend and frontend.
5. Keep workers responsible for background intelligence and automation.

## 🔄 System Workflow

```text
User → Adds Product
      ↓
Scraper → Extracts product data
      ↓
Database → Stores snapshots
      ↓
Worker → Runs periodic sync
      ↓
Alert Engine → Evaluates rules
      ↓
Telegram → Sends notification
```

## 🧩 Key Features

- 📦 Product ingestion from real URLs
- 📉 Historical price tracking
- 🚨 Smart alerts (price drop, target reached, lowest price)
- 🔁 Background worker sync system
- 📩 Telegram notification delivery
- 🌙 Premium dark dashboard UI
- ⚡ SSR-first frontend architecture

## 🛣 Roadmap

- [ ] Authentication
- [ ] Advanced analytics and trends
- [ ] More store integrations
- [ ] Deal scoring engine
- [ ] Mobile UX polish

## 🤝 Contributing

Contributions are welcome.

Please:

- follow the architecture rules
- keep modules focused and isolated
- avoid unnecessary abstraction
- maintain readability

## 📜 License

MIT License
