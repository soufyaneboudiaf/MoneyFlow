# MoneyFlow Architecture

## 1. Project overview

MoneyFlow is a browser-facing personal-finance frontend demo built on the supplied Next.js App Router scaffold. It demonstrates a dashboard, transaction management, budgets, analytics, a financial calendar, and user preferences using realistic sample records. This is deliberately not a banking connection or an authenticated service: all application data is mock data persisted in the current browser.

## 2. Technology choices

- **Next.js 16 App Router / React 19 / TypeScript**: retain the existing scaffold, server-render the document shell, and run the interactive finance experience in a client component.
- **Tailwind CSS 4**: installed baseline, with a custom token-driven CSS system in `app/globals.css` for precise layouts and responsive behavior.
- **Recharts**: responsive area, bar, and donut visualizations.
- **React Hook Form + Zod + @hookform/resolvers**: validated transaction and budget dialogs.
- **Lucide React**: consistent interface icons.
- **Browser localStorage**: explicit demo persistence only; it can be replaced behind a repository interface when a server is introduced.

The original request mentioned Vite and React Router as options. The active project is Next.js; its App Router shell remains in place, and the dashboard's client-side navigation switches between page views without introducing a second router.

## 3. Actual folder structure

```text
app/
  globals.css                  # Theme tokens, component styles, and responsive rules
  layout.tsx                   # Metadata, viewport, Geist font setup, root document
  page.tsx                     # Auth gate: shows AuthPage or FinanceApp per session
components/
  auth/
    auth-context.tsx           # Fake auth provider persisted in localStorage
    auth-page.tsx              # Login/signup forms with Zod validation
    auth-layout.tsx            # Shared auth layout and form primitives
  moneyflow/
    finance-app.tsx            # Shared state, interactions, page views, dialogs, charts
lib/
  finance-data.ts              # Finance types, sample data, currency/date/calculation helpers
  finance-storage.ts           # Per-user browser persistence adapter
README.md                      # Setup and demo data instructions
ARCHITECTURE.md                # This implementation reference
```

`components/ui/button.tsx` and `lib/utils.ts` remain available from the scaffold but this interface uses small local presentation primitives to keep its distinctive design consistent.

## 4. Component hierarchy

```mermaid
flowchart TD
  Layout[app/layout.tsx] --> Page[app/page.tsx]
  Page --> App[FinanceApp]
  App --> Sidebar[Sidebar and top navigation]
  App --> View{Selected view}
  View --> Dashboard[Dashboard]
  View --> Transactions[TransactionsPage]
  View --> Budgets[BudgetsPage]
  View --> Analytics[AnalyticsPage]
  View --> Calendar[CalendarPage]
  View --> Settings[SettingsPage]
  App --> Dialogs[TransactionDialog / BudgetDialog]
  Dashboard --> Widgets[StatCard / TransactionRow / Progress]
```

`FinanceApp` owns cross-page state and workflows. Page-level components receive explicit values and event handlers. Small shared components (`Surface`, `Button`, `SectionHeading`, `Progress`, `CategoryIcon`, `TransactionRow`) keep visual and interaction conventions aligned.

## 5. Routing architecture

The root route `/` hosts the single-page finance interface. The sidebar's selected view is React state (`PageName`), so navigation is immediate and does not create URL paths. This suits a frontend-only demo. If direct links and browser history are required later, map the same views to App Router routes or adopt a single client router rather than adding overlapping route systems.

## 6. State and persistence

`FinanceApp` initializes with the user-scoped sample state (sample transactions, budgets, and notifications with the signed-in user's profile). After mount it reads the per-user `moneyflow-finance-v2:<userId>` localStorage key and restores saved transactions, budgets, notifications, and profile preferences. All writes flow through `persist(nextState)`, which updates React state and serializes the complete state to the same key. The profile form has an editable draft; saving commits it together with finance state. `Reset sample data` asks for confirmation and restores the initial sample state. Currency, date format, language, and theme preferences are applied across views (currency symbols, date formatting/locale, and the dark theme).

This persistence is local to one browser and is not secure storage. Never use it for bank credentials, authentication tokens, or sensitive financial account details. Storage read/write failures are handled as user-visible status messages.

## 7. Data flow

```mermaid
flowchart LR
  Mock[initialFinanceState] --> State[FinanceApp state]
  Storage[(localStorage)] -->|hydrate on mount| State
  State --> Derived[derived totals, categories, filters]
  Derived --> Views[Dashboard / Transactions / Budgets / Analytics / Calendar]
  Dialog[Validated dialog] -->|create or update| Persist[persist(next)]
  Views -->|delete / preferences / reset| Persist
  Persist --> State
  Persist --> Storage
```

The UI does not read localStorage directly. `lib/finance-data.ts` supplies static sample data and pure calculation helpers. The application layer owns persistence and passes state to views.

## 8. Mock data and calculations

`FinanceState` contains typed transactions, monthly category budgets, and profile preferences. Transaction dates are ISO date strings. `currentMonthTransactions` filters using the user's local calendar month; `totals` sums income and expense separately; `spentByCategory` groups expense values. Current balance is total income less total expenses across all recorded transactions. Dashboard savings is current-month income less current-month expenses; savings rate divides those savings by income with a zero-income guard. Budget progress compares categorized month expenses with each category's configured limit and clamps the displayed progress bar at 100%, while the label can show more than 100% spent.

Some long-range analytics bars are illustrative mock trend points; the current-month summary and category totals are computed from transactions. This distinction keeps historical charts visually useful without implying imported bank history.

## 9. Transaction workflow

```mermaid
sequenceDiagram
  participant U as User
  participant D as TransactionDialog
  participant V as Zod / React Hook Form
  participant A as FinanceApp
  participant S as Browser storage
  U->>D: Enter title, amount, type, category, date
  D->>V: Submit validated form
  V-->>D: Field errors or valid input
  D->>A: onSave(input)
  A->>A: Add or replace transaction
  A->>S: Persist full state
  A-->>U: Close dialog and show toast
```

Create, edit, and delete operate against in-memory state and persist after each change. Delete asks for browser confirmation. Current balance, dashboard totals, category breakdown, budget usage, and transaction lists are derived again from the updated state.

## 10. Budget workflow

`BudgetDialog` uses a Zod schema to require a category and positive limit. Categories already budgeted are excluded from the create selector. Saving creates or edits the budget, while deletion requires confirmation. Budget cards derive spend from the current month's expense totals for the matching category. Progress uses normal (<70%), warning (70–90%), and critical (>90%) visual states and communicates exceeded amounts in the remaining/over label.

## 11. Charts and calendar

Recharts `ResponsiveContainer` keeps chart sizing responsive. Dashboard cash flow uses `AreaChart`, spending mix uses `PieChart`, and analytics uses `BarChart` plus an area trend. Tooltips, axes, legends, and labels provide context without requiring color alone. Calendar cells are calculated from the selected year/month and transaction ISO dates; clicking a cell selects the day, reveals its transactions, and offers a transaction action.

The annual analytics series is currently an explicitly illustrative fixed sample. The category breakdown and current period KPIs are computed from actual in-browser transactions.

## 12. Validation, errors, and notifications

Transaction form validation requires a title of at least two characters, positive amount, category, and date. Budget validation requires a category and positive limit. React Hook Form renders inline Zod messages. Destructive actions use a browser confirmation prompt. A small status toast announces successful changes, exports, and storage issues. Empty search results have a dedicated empty state.

## 13. API boundary and future FastAPI

No network API exists in this demo. `FinanceApp` currently calls the local `persist` helper. To migrate cleanly, introduce typed repositories under `lib/` or `services/api/` with methods such as `listTransactions`, `createTransaction`, `updateTransaction`, and `deleteTransaction`, then implement a local adapter and a FastAPI adapter against the same input/output types. Views should continue receiving state and callbacks instead of calling `fetch` directly.

A FastAPI client can use a configured public API origin and typed `fetch` wrappers. Keep credentials server-side; do not expose secrets in `NEXT_PUBLIC_*`. FastAPI should validate requests with Pydantic, persist with SQLAlchemy/SQLite, and return normalized ISO dates and amounts. On migration, hydrate state from the API and invalidate/re-fetch relevant queries after mutations rather than writing server-authoritative data to localStorage.

## 14. Important trade-offs

- The Next.js scaffold was retained instead of replacing the project with Vite; this avoids discarding installed project conventions.
- Navigation is a stateful single-screen flow, not deep-link routing.
- `localStorage` is used because this explicitly requested frontend demo requires local persistence; it is not suitable as a production finance datastore.
- The chart history is demonstrative, while summary figures are dynamically calculated from local transaction data.
- The visual system uses five primary palette values, with neutrals and alpha variations to keep information clear and accessible.

## 15. Adding features

1. Define or extend domain types in `lib/finance-data.ts`.
2. Add pure calculations there when they have no UI dependencies.
3. Add state transitions and persistence in `FinanceApp` or extract a provider/repository when the application grows.
4. Pass values and callbacks into the relevant page component.
5. Use a Zod schema and React Hook Form for user-entered data.
6. Add semantic labels and keyboard-accessible controls.
7. Update this document when the actual structure or data flow changes.

## 16. Run and maintain

The app uses the existing `pnpm dev` script for its Next.js preview. Dependencies are declared in `package.json` and `pnpm-lock.yaml`. Use the package manager's type/lint checks where configured; this starter currently defines dev, build, and start scripts only. Production builds are a separate deployment check and are not needed to start the development preview.
