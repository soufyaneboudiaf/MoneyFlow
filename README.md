# MoneyFlow

A responsive personal-finance frontend demo built on Next.js, React, and TypeScript. It includes a dashboard, transaction manager, budgets, analytics, a financial calendar, and preferences, populated with editable sample data. Users can sign up, log in, or continue with Google — all frontend-only with session persisted in the browser.

## Features

- **Authentication** — Login and sign up with email/password, or continue with Google. Session is stored in `localStorage` and persists across page reloads.
- **Dashboard** — Total balance, monthly income/expenses, savings rate, cash flow chart, spending breakdown, recent transactions, and budget check-in.
- **Transactions** — Add, edit, and delete income/expense transactions with categories, dates, and search/filter/sort.
- **Budgets** — Set monthly category limits and track progress against spending.
- **Analytics** — Income vs. expenses over time and category breakdown charts.
- **Calendar** — View transactions by day on a monthly financial calendar.
- **Settings** — Edit profile name/email, currency, date format, language, and theme. Export transactions to CSV or reset to sample data.
- **Notifications** — Browse account activity, mark notifications as read, and delete them. The bell in the top bar shows an unread indicator.
- **Sign out** — Available from the sidebar profile row.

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

Transactions, budgets, notifications, preferences, and the auth session are sample data stored in this browser's `localStorage`. Each signed-in user gets their own finance data key (`moneyflow-finance-v2:<userId>`), starting from the sample dataset. Use **Settings → Reset data** to restore the original sample finance data, and **Sign out** to clear the auth session. This demo has no authentication backend, bank connection, server, database, or real financial data access.

## Auth flow

The app opens on the login/signup page when no session exists. After signing in (email/password or Google), the user is routed to the finance dashboard. Signing out clears the session and returns to the auth page. All auth state lives in `components/auth/auth-context.tsx` and is persisted under the `moneyflow_auth_user` localStorage key.

## Future API integration

The UI uses typed finance models and a small storage adapter. Replace the adapter with a typed FastAPI repository/client when adding the backend; keep page components consuming state and callbacks rather than browser storage or direct network calls. The architecture and workflows are documented in [ARCHITECTURE.md](./ARCHITECTURE.md).
