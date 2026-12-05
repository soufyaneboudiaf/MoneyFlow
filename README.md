# MoneyFlow

A responsive personal-finance frontend demo built on Next.js, React, and TypeScript. It includes a dashboard, transaction manager, budgets, analytics, a financial calendar, and preferences, populated with editable sample data.

## Requirements

- Node.js 20 or newer
- pnpm (the project lockfile uses pnpm)

## Install and run

```bash
pnpm install
pnpm dev
```

Open the local URL reported by Next.js. The development server runs the Next.js App Router project from the repository root.

## Checks and production build

```bash
pnpm exec tsc --noEmit
pnpm build
pnpm start
```

## Demo data

Transactions, budgets, and preferences are sample data stored in this browser's `localStorage`. Use **Settings → Reset data** to restore the original samples. This demo has no authentication, bank connection, server, database, or real financial data access.

## Future API integration

The UI uses typed finance models and a small storage adapter. Replace the adapter with a typed FastAPI repository/client when adding the backend; keep page components consuming state and callbacks rather than browser storage or direct network calls. The architecture and workflows are documented in [ARCHITECTURE.md](./ARCHITECTURE.md).
