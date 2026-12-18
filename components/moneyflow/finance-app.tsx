"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  ArrowDownLeft,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarDays,
  Check,
  CreditCard,
  Download,
  FileChartColumnIncreasing,
  LayoutDashboard,
  LogOut,
  Menu,
  MoreHorizontal,
  Pencil,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  TrendingDown,
  TrendingUp,
  Wallet,
  X,
  Utensils,
  CarFront,
  HeartPulse,
  Clapperboard,
  BriefcaseBusiness,
  Coffee,
  House,
  Calendar,
  CircleDollarSign,
  type LucideIcon,
} from "lucide-react";
import {
  categories,
  currencySymbol,
  currentMonthTransactions,
  formatDisplayDate,
  formatLongDate,
  formatShortDate,
  localDateISO,
  localeForLanguage,
  money,
  spentByCategory,
  totals,
  type Budget,
  type FinanceState,
  type Transaction,
} from "@/lib/finance-data";
import { loadFinanceState, saveFinanceState } from "@/lib/finance-storage";
import { useAuth } from "@/components/auth/auth-context";

const navItems: { label: string; icon: LucideIcon }[] = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Transactions", icon: CreditCard },
  { label: "Budgets", icon: Wallet },
  { label: "Analytics", icon: FileChartColumnIncreasing },
  { label: "Calendar", icon: CalendarDays },
  { label: "Settings", icon: Settings },
  { label: "Notifications", icon: Bell },
];
const categoryIcons: Record<string, LucideIcon> = {
  Housing: House,
  "Food & dining": Utensils,
  Shopping: ShoppingBag,
  Transportation: CarFront,
  Entertainment: Clapperboard,
  Health: HeartPulse,
  Salary: BriefcaseBusiness,
  "Side income": CircleDollarSign,
  Utilities: Activity,
  Other: Coffee,
};
const chartColors = ["#168763", "#e4ad62", "#79827a"];
const transactionSchema = z.object({
  title: z.string().trim().min(2, "Add a transaction name"),
  amount: z.coerce
    .number()
    .finite("Enter a valid amount")
    .positive("Enter an amount greater than zero"),
  type: z.enum(["income", "expense"]),
  category: z.string().min(1, "Choose a category"),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date"),
  description: z.string().optional(),
});
type TransactionFormInput = z.input<typeof transactionSchema>;
type TransactionForm = z.output<typeof transactionSchema>;
const budgetSchema = z.object({
  category: z.string().min(1, "Choose a category"),
  limit: z.coerce
    .number()
    .finite("Enter a valid limit")
    .positive("Set a limit greater than zero"),
});
type BudgetFormInput = z.input<typeof budgetSchema>;
type BudgetForm = z.output<typeof budgetSchema>;
type PageName =
  | "Dashboard"
  | "Transactions"
  | "Budgets"
  | "Analytics"
  | "Calendar"
  | "Settings"
  | "Notifications";
function IconButton({
  children,
  label,
  onClick,
  className = "",
}: {
  children: React.ReactNode;
  label: string;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`icon-button ${className}`}
    >
      {children}
    </button>
  );
}
function Button({
  children,
  onClick,
  variant = "primary",
  type = "button",
  className = "",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "soft" | "plain";
  type?: "button" | "submit";
  className?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      className={`button button-${variant} ${className}`}
    >
      {children}
    </button>
  );
}
function Surface({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <section className={`surface ${className}`}>{children}</section>;
}
function SectionHeading({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="section-heading">
      <div>
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
function Progress({ value, tone = "green" }: { value: number; tone?: string }) {
  const width = Number.isFinite(value)
    ? Math.min(Math.max(value, 0), 100)
    : 0;
  return (
    <div className="progress-track">
      <div
        className={`progress-fill ${tone}`}
        style={{ width: `${width}%` }}
      />
    </div>
  );
}

export default function FinanceApp({
  initialState,
  asOfDate,
  userId,
}: {
  initialState: FinanceState;
  asOfDate: string;
  userId: string;
}) {
  const [state, setState] = useState<FinanceState>(initialState);
  const [page, setPage] = useState<PageName>("Dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All types");
  const [categoryFilter, setCategoryFilter] = useState("All categories");
  const [dateRange, setDateRange] = useState("All dates");
  const [sortBy, setSortBy] = useState("Newest first");
  const [period, setPeriod] = useState("Last 30 days");
  const [analyticsPeriod, setAnalyticsPeriod] = useState("This year");
  const [toast, setToast] = useState("");
  const [transactionModal, setTransactionModal] = useState(false);
  const [transactionDate, setTransactionDate] = useState(asOfDate);
  const [budgetModal, setBudgetModal] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [calendarDate, setCalendarDate] = useState(() => {
    const [year, month] = asOfDate.split("-").map(Number);
    return new Date(year, (month || 1) - 1, 1);
  });
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [settings, setSettings] = useState(initialState.profile);
  const [query, setQuery] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const { logout } = useAuth();

  useEffect(() => {
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (!hydrated) return;
    const saved = loadFinanceState(userId);
    if (saved) {
      setState({ ...saved, notifications: saved.notifications ?? [] });
      setSettings(saved.profile);
    }
  }, [hydrated, userId]);
  useEffect(() => {
    if (toast) {
      const timeout = window.setTimeout(() => setToast(""), 3000);
      return () => window.clearTimeout(timeout);
    }
  }, [toast]);
  const persist = (next: FinanceState) => {
    setState(next);
    setSettings(next.profile);
    try {
      saveFinanceState(userId, next);
    } catch {
      setToast("Unable to save changes in this browser");
    }
  };
  const current = useMemo(
    () => currentMonthTransactions(state.transactions, asOfDate),
    [state.transactions, asOfDate],
  );
  const monthTotals = useMemo(() => totals(current), [current]);
  const balance = useMemo(
    () =>
      totals(state.transactions).income - totals(state.transactions).expense,
    [state.transactions],
  );
  const categoryData = useMemo(() => {
    const map = spentByCategory(current);
    const sum = Object.values(map).reduce((a, b) => a + b, 0);
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .map(([name, value], i) => ({
        name,
        value: Math.round(value),
        percent: sum ? Math.round((value / sum) * 100) : 0,
        color: chartColors[i % chartColors.length],
      }));
  }, [current]);
  const searchTerm = search.trim().toLowerCase();
  const filteredTransactions = state.transactions
    .filter(
      (t) =>
        t.title.toLowerCase().includes(searchTerm) ||
        t.category.toLowerCase().includes(searchTerm) ||
        (t.description ?? "").toLowerCase().includes(searchTerm),
    )
    .filter((t) => filter === "All types" || t.type === filter.toLowerCase())
    .filter(
      (t) =>
        categoryFilter === "All categories" || t.category === categoryFilter,
    )
    .filter((t) => {
      if (dateRange === "All dates") return true;
      const value = new Date(`${t.date}T12:00:00`);
      const reference = new Date(`${asOfDate}T12:00:00`);
      if (dateRange === "This month")
        return (
          value.getMonth() === reference.getMonth() &&
          value.getFullYear() === reference.getFullYear()
        );
      if (dateRange === "This year")
        return value.getFullYear() === reference.getFullYear();
      const cutoff = new Date(reference);
      cutoff.setDate(
        cutoff.getDate() - (dateRange === "Last 30 days" ? 30 : 90),
      );
      return value >= cutoff && value <= reference;
    })
    .sort((a, b) =>
      sortBy === "Oldest first"
        ? a.date.localeCompare(b.date)
        : sortBy === "Amount high to low"
          ? b.amount - a.amount
          : sortBy === "Amount low to high"
            ? a.amount - b.amount
            : b.date.localeCompare(a.date),
    );
  const showToast = (message: string) => setToast(message);
  const openTransaction = (transaction?: Transaction, date?: string) => {
    setEditing(transaction || null);
    setTransactionDate(transaction?.date || date || asOfDate);
    setTransactionModal(true);
  };
  const removeTransaction = (id: string) => {
    if (
      window.confirm("Delete this transaction? This action cannot be undone.")
    ) {
      persist({
        ...state,
        transactions: state.transactions.filter((t) => t.id !== id),
      });
      showToast("Transaction deleted");
    }
  };
  const saveTransaction = (data: TransactionForm) => {
    const next = editing
      ? state.transactions.map((t) =>
          t.id === editing.id ? { ...data, id: editing.id } : t,
        )
      : [{ ...data, id: crypto.randomUUID() }, ...state.transactions];
    persist({ ...state, transactions: next });
    setTransactionModal(false);
    setEditing(null);
    showToast(editing ? "Transaction updated" : "Transaction added");
  };
  const saveBudget = (data: BudgetForm) => {
    const next = editingBudget
      ? state.budgets.map((b) =>
          b.id === editingBudget.id ? { ...b, ...data } : b,
        )
      : [
          ...state.budgets.filter((b) => b.category !== data.category),
          { ...data, id: crypto.randomUUID() },
        ];
    persist({ ...state, budgets: next });
    setBudgetModal(false);
    setEditingBudget(null);
    showToast(editingBudget ? "Budget updated" : "Budget created");
  };
  const removeBudget = (id: string) => {
    if (window.confirm("Delete this budget?")) {
      persist({ ...state, budgets: state.budgets.filter((b) => b.id !== id) });
      showToast("Budget deleted");
    }
  };
  const markRead = (id: string) => {
    persist({
      ...state,
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n,
      ),
    });
  };
  const deleteNotification = (id: string) => {
    if (window.confirm("Delete this notification?")) {
      persist({
        ...state,
        notifications: state.notifications.filter((n) => n.id !== id),
      });
      showToast("Notification deleted");
    }
  };
  const navigate = (name: PageName) => {
    setPage(name);
    setMobileOpen(false);
    setSearch("");
    setFilter("All types");
    setCategoryFilter("All categories");
    setDateRange("All dates");
    setSortBy("Newest first");
  };
  const exportCsv = () => {
    // Spreadsheet apps treat cells starting with these characters as formulas.
    const safeCell = (value: string) =>
      /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
    const rows = [
      ["Name", "Category", "Date", "Type", "Amount"],
      ...state.transactions.map((t) => [
        safeCell(t.title),
        safeCell(t.category),
        t.date,
        t.type,
        t.amount.toString(),
      ]),
    ];
    const csv = rows
      .map((row) =>
        row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(","),
      )
      .join("\n");
    const blob = new Blob([`\ufeff${csv}`], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "moneyflow-transactions.csv";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    showToast("Transactions exported");
  };
  const resetData = () => {
    if (
      window.confirm("Reset all saved changes and restore the sample data?")
    ) {
      persist(initialState);
      showToast("Sample data restored");
    }
  };
  const saveProfile = (event: FormEvent) => {
    event.preventDefault();
    const name = settings.name.trim();
    const email = settings.email.trim();
    if (!name || !email) {
      showToast("Name and email cannot be empty");
      return;
    }
    persist({ ...state, profile: { ...settings, name, email } });
    showToast("Preferences saved");
  };
  const monthChange = (offset: number) => {
    setCalendarDate(
      new Date(calendarDate.getFullYear(), calendarDate.getMonth() + offset, 1),
    );
    setSelectedDay(null);
  };
  const pageTitle = page === "Calendar" ? "Financial calendar" : page;
  const initials =
    state.profile.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "U";
  const unreadCount = state.notifications.filter((n) => !n.read).length;

  return (
    <div className="app-shell" data-theme={state.profile.theme.toLowerCase()}>
      {mobileOpen && (
        <button
          className="mobile-scrim"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <span />
          </div>
          <span>moneyflow</span>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <nav aria-label="Main navigation" className="nav-list">
          {navItems.map((item) => (
            <button
              key={item.label}
              onClick={() => navigate(item.label as PageName)}
              className={`nav-item ${page === item.label ? "nav-active" : ""}`}
            >
              <item.icon size={18} strokeWidth={1.8} />
              <span>{item.label}</span>
              {item.label === "Transactions" && (
                <span className="nav-count">{state.transactions.length}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button className="profile-row" onClick={() => navigate("Settings")}>
            <div className="avatar">{initials}</div>
            <span className="profile-copy">
              <strong>{state.profile.name}</strong>
              <small>Personal account</small>
            </span>
            <MoreHorizontal size={19} className="muted-icon" />
          </button>
          <button
            className="profile-row"
            onClick={logout}
            style={{ color: "#a95d4e" }}
          >
            <div
              className="avatar"
              style={{ background: "#eadbd7", color: "#a95d4e" }}
            >
              {initials}
            </div>
            <span className="profile-copy">
              <strong>Sign out</strong>
              <small>End your session</small>
            </span>
            <LogOut
              size={19}
              className="muted-icon"
              style={{ color: "#a95d4e" }}
            />
          </button>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <IconButton
              label="Open navigation"
              className="mobile-menu"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={20} />
            </IconButton>
            <div>
              <div className="breadcrumbs">
                <span>Workspace</span>
                <span className="crumb-slash">/</span>
                <strong>{pageTitle}</strong>
              </div>
            </div>
          </div>
          <div className="topbar-actions">
            <label className="top-search">
              <Search size={16} />
              <input
                aria-label="Search transactions"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    navigate("Transactions");
                    setSearch(query);
                  }
                }}
                placeholder="Search anything..."
              />
              <kbd>⌘ K</kbd>
            </label>
            <IconButton
              label="Notifications"
              className="notification-button"
              onClick={() => navigate("Notifications")}
            >
              <Bell size={18} />
              {unreadCount > 0 && <i />}
            </IconButton>
            <div className="top-avatar">{initials}</div>
          </div>
        </header>
        <div className="page-content">
          {page === "Dashboard" && (
            <Dashboard
              asOfDate={asOfDate}
              state={state}
              current={current}
              monthTotals={monthTotals}
              balance={balance}
              categoryData={categoryData}
              period={period}
              setPeriod={setPeriod}
              openTransaction={() => openTransaction()}
              navigate={navigate}
            />
          )}
          {page === "Transactions" && (
            <TransactionsPage
              transactions={filteredTransactions}
              allTransactions={state.transactions}
              search={search}
              setSearch={setSearch}
              filter={filter}
              setFilter={setFilter}
              categoryFilter={categoryFilter}
              setCategoryFilter={setCategoryFilter}
              dateRange={dateRange}
              setDateRange={setDateRange}
              sortBy={sortBy}
              setSortBy={setSortBy}
              currency={state.profile.currency}
              dateFormat={state.profile.dateFormat}
              language={state.profile.language}
              openTransaction={openTransaction}
              removeTransaction={removeTransaction}
            />
          )}
          {page === "Budgets" && (
            <BudgetsPage
              state={state}
              monthTransactions={current}
              openBudget={(budget?: Budget) => {
                setEditingBudget(budget || null);
                setBudgetModal(true);
              }}
              removeBudget={removeBudget}
            />
          )}
          {page === "Analytics" && (
            <AnalyticsPage
              current={current}
              state={state}
              period={analyticsPeriod}
              setPeriod={setAnalyticsPeriod}
              categoryData={categoryData}
            />
          )}
          {page === "Calendar" && (
            <CalendarPage
              state={state}
              calendarDate={calendarDate}
              monthChange={monthChange}
              selectedDay={selectedDay}
              setSelectedDay={setSelectedDay}
              openTransaction={openTransaction}
            />
          )}
          {page === "Settings" && (
            <SettingsPage
              settings={settings}
              setSettings={setSettings}
              saveProfile={saveProfile}
              exportCsv={exportCsv}
              resetData={resetData}
            />
          )}
          {page === "Notifications" && (
            <NotificationPage
              state={state}
              markRead={markRead}
              deleteNotification={deleteNotification}
            />
          )}
        </div>
      </main>
      {transactionModal && (
        <TransactionDialog
          editing={editing}
          initialDate={transactionDate}
          currency={state.profile.currency}
          onClose={() => {
            setTransactionModal(false);
            setEditing(null);
          }}
          onSave={saveTransaction}
        />
      )}
      {budgetModal && (
        <BudgetDialog
          editing={editingBudget}
          budgets={state.budgets}
          currency={state.profile.currency}
          onClose={() => {
            setBudgetModal(false);
            setEditingBudget(null);
          }}
          onSave={saveBudget}
        />
      )}
      {toast && (
        <div className="toast" role="status">
          <span className="toast-check">
            <Check size={14} />
          </span>
          {toast}
        </div>
      )}
    </div>
  );
}

function Dashboard({
  asOfDate,
  state,
  current,
  monthTotals,
  balance,
  categoryData,
  period,
  setPeriod,
  openTransaction,
  navigate,
}: {
  asOfDate: string;
  state: FinanceState;
  current: Transaction[];
  monthTotals: { income: number; expense: number };
  balance: number;
  categoryData: {
    name: string;
    value: number;
    percent: number;
    color: string;
  }[];
  period: string;
  setPeriod: (p: string) => void;
  openTransaction: () => void;
  navigate: (p: PageName) => void;
}) {
  const monthlyMock = [
    { income: 4500, expense: 2920 },
    { income: 4800, expense: 3140 },
    { income: 4700, expense: 2780 },
    { income: 5100, expense: 3500 },
    { income: 5000, expense: 3180 },
    { income: 5400, expense: 3450 },
    { income: 5200, expense: 3150 },
    { income: 5600, expense: 3510 },
    { income: 5300, expense: 3200 },
    { income: 5700, expense: 3480 },
    { income: 5500, expense: 3300 },
    { income: 5880, expense: 3590 },
  ];
  const [refYear, refMonth] = asOfDate.split("-").map(Number);
  const buildMonths = (count: number) =>
    Array.from({ length: count }, (_, i) => ({
      day: new Intl.DateTimeFormat("en-US", { month: "short" }).format(
        new Date(refYear, (refMonth || 1) - 1 - (count - 1 - i), 1),
      ),
      ...monthlyMock[(12 - count + i) % 12],
    }));
  const daySeries = [
    { day: "01", income: 680, expense: 380 },
    { day: "04", income: 520, expense: 290 },
    { day: "07", income: 740, expense: 410 },
    { day: "10", income: 610, expense: 360 },
    { day: "13", income: 890, expense: 510 },
    { day: "16", income: 690, expense: 430 },
    { day: "19", income: 940, expense: 590 },
    { day: "22", income: 810, expense: 480 },
    { day: "25", income: 1020, expense: 620 },
    { day: "28", income: 930, expense: 540 },
  ];
  const balanceData =
    period === "Last 7 days"
      ? daySeries.slice(-7)
      : period === "Last 6 months"
        ? buildMonths(6)
        : period === "Last 12 months"
          ? buildMonths(12)
          : daySeries;
  const avgBudget = state.budgets.reduce((sum, b) => sum + b.limit, 0);
  const expenseByCategory = spentByCategory(current);
  const recent = [...state.transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);
  const savings = monthTotals.income - monthTotals.expense;
  const savingsRate = monthTotals.income
    ? Math.round((savings / monthTotals.income) * 100)
    : 0;
  const topCategory = categoryData[0]?.name;
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  return (
    <>
      <div className="welcome-row">
        <div>
          <div className="eyebrow">
            <span className="live-dot" /> YOUR MONEY, IN FOCUS
          </div>
          <h1>
            {greeting}, {state.profile.name.split(" ")[0]}{" "}
            <Sparkles className="wave" size={18} aria-hidden="true" />
          </h1>
          <p>Here&apos;s what&apos;s happening with your finances today.</p>
        </div>
        <div className="welcome-actions">
          <span className="date-chip">
            <Calendar size={15} />
            {new Intl.DateTimeFormat(
              localeForLanguage(state.profile.language),
              {
                weekday: "short",
                month: "short",
                day: "numeric",
                timeZone: "UTC",
              },
            ).format(new Date(`${asOfDate}T00:00:00Z`))}
          </span>
          <Button onClick={openTransaction}>
            <Plus size={17} /> Add transaction
          </Button>
        </div>
      </div>
      <div className="stats-grid">
        <StatCard
          label="Total balance"
          value={money(balance, state.profile.currency)}
          note="Across all accounts"
          trend="+8.2%"
          icon={Wallet}
          accent="balance"
          spark={[22, 30, 24, 38, 34, 51, 44, 62, 56, 73, 66, 88]}
        />
        <StatCard
          label="Monthly income"
          value={money(monthTotals.income, state.profile.currency)}
          note="vs. last month"
          trend="+4.6%"
          icon={ArrowDownLeft}
          spark={[20, 30, 26, 48, 38, 53, 49, 67, 58, 79, 73, 88]}
        />
        <StatCard
          label="Monthly expenses"
          value={money(monthTotals.expense, state.profile.currency)}
          note="vs. last month"
          trend="−2.1%"
          icon={ArrowUpRight}
          spark={[75, 66, 70, 52, 58, 45, 51, 37, 43, 27, 34, 23]}
          down
        />
        <StatCard
          label="Monthly savings"
          value={money(savings, state.profile.currency)}
          note="Savings rate"
          trend={`${monthTotals.income ? Math.round((savings / monthTotals.income) * 100) : 0}%`}
          icon={Sparkles}
          spark={[18, 25, 35, 28, 44, 39, 54, 48, 67, 61, 73, 86]}
        />
      </div>
      <div className="dashboard-grid">
        <Surface className="overview-card">
          <div className="surface-heading">
            <div>
              <div className="eyebrow">CASH FLOW</div>
              <h2>Income vs. expenses</h2>
              <p>Keep your monthly momentum in sight</p>
            </div>
            <select
              className="select-compact"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              aria-label="Chart time period"
            >
              {[
                "Last 7 days",
                "Last 30 days",
                "Last 6 months",
                "Last 12 months",
              ].map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </div>
          <div className="chart-legend">
            <span>
              <i className="legend-income" />
              Income
            </span>
            <span>
              <i className="legend-expense" />
              Expenses
            </span>
            <strong>
              <TrendingUp size={14} /> 12.8% <small>vs last month</small>
            </strong>
          </div>
          <div className="cashflow-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={balanceData}
                margin={{ top: 14, right: 4, left: -22, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#15986c" stopOpacity={0.17} />
                    <stop offset="100%" stopColor="#15986c" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expenseFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#e5aa5d" stopOpacity={0.12} />
                    <stop offset="100%" stopColor="#e5aa5d" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  vertical={false}
                  stroke="#eef0ec"
                  strokeDasharray="3 5"
                />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#969d96", fontSize: 11 }}
                  tickMargin={12}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#969d96", fontSize: 10 }}
                  tickFormatter={(v) =>
                    `${currencySymbol(state.profile.currency)}${v / 1000}k`
                  }
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #e6e9e4",
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="income"
                  stroke="#15986c"
                  strokeWidth={2.5}
                  fill="url(#incomeFill)"
                />
                <Area
                  type="monotone"
                  dataKey="expense"
                  stroke="#e5aa5d"
                  strokeWidth={2.5}
                  fill="url(#expenseFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Surface>
        <Surface className="spending-card">
          <div className="surface-heading">
            <div>
              <div className="eyebrow">SPENDING BREAKDOWN</div>
              <h2>Where it goes</h2>
            </div>
            <button className="text-link" onClick={() => navigate("Analytics")}>
              Details <ArrowRight size={14} />
            </button>
          </div>
          <div className="donut-wrap">
            <ResponsiveContainer width="100%" height={190}>
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={59}
                  outerRadius={79}
                  paddingAngle={4}
                  stroke="none"
                  cornerRadius={4}
                >
                  {categoryData.map((entry, i) => (
                    <Cell
                      key={entry.name}
                      fill={entry.color || chartColors[i % chartColors.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v) => money(Number(v), state.profile.currency)}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-total">
              <strong>
                {money(monthTotals.expense, state.profile.currency)}
              </strong>
              <span>spent this month</span>
            </div>
          </div>
          <div className="category-legend">
            {categoryData.slice(0, 4).map((item, i) => (
              <div key={item.name}>
                <span>
                  <i style={{ background: item.color || chartColors[i] }} />
                  {item.name}
                </span>
                <strong>{money(item.value, state.profile.currency)}</strong>
              </div>
            ))}
          </div>
        </Surface>
      </div>
      <div className="dashboard-grid bottom-grid">
        <Surface className="transactions-card">
          <SectionHeading
            title="Recent transactions"
            subtitle="Your latest money moves"
            action={
              <button
                className="text-link"
                onClick={() => navigate("Transactions")}
              >
                View all <ArrowRight size={14} />
              </button>
            }
          />
          <div className="transaction-list">
            {recent.map((t) => (
              <TransactionRow
                key={t.id}
                transaction={t}
                profile={state.profile}
              />
            ))}
          </div>
        </Surface>
        <Surface className="budgets-card">
          <SectionHeading
            title="Budget check-in"
            subtitle="A little progress goes a long way"
            action={
              <button
                className="more-button"
                onClick={() => navigate("Budgets")}
                aria-label="See all budgets"
              >
                <ArrowRight size={16} />
              </button>
            }
          />
          <div className="budget-mini-list">
            {state.budgets.slice(0, 4).map((b) => {
              const spent = expenseByCategory[b.category] || 0;
              const ratio = Math.round((spent / b.limit) * 100);
              return (
                <div className="budget-mini" key={b.id}>
                  <div className="budget-mini-top">
                    <div className="category-icon small">
                      <CategoryIcon category={b.category} size={15} />
                    </div>
                    <span>{b.category}</span>
                    <strong>
                      {money(spent, state.profile.currency)}{" "}
                      <small>/ {money(b.limit, state.profile.currency)}</small>
                    </strong>
                  </div>
                  <Progress
                    value={ratio}
                    tone={ratio > 90 ? "red" : ratio > 70 ? "amber" : "green"}
                  />
                </div>
              );
            })}
          </div>
        </Surface>
      </div>
      <div className="insight-banner">
        <div className="insight-spark">
          <Sparkles size={18} />
        </div>
        <div>
          <strong>
            {savings >= 0
              ? "A good month is taking shape"
              : "Spending is ahead of income"}
          </strong>
          <p>
            {savings >= 0
              ? `You've saved ${Math.max(0, savingsRate)}% of your income so far.`
              : `You've spent ${money(-savings, state.profile.currency)} more than your income so far.`}
            {topCategory
              ? ` ${topCategory} is your biggest expense category this month — a good place to look for savings.`
              : ""}
          </p>
        </div>
        <button
          onClick={() => navigate("Analytics")}
          className="insight-action"
        >
          Explore insights <ArrowRight size={15} />
        </button>
      </div>
      <div className="sr-only">
        Total planned monthly budget: {money(avgBudget, state.profile.currency)}
      </div>
    </>
  );
}
function StatCard({
  label,
  value,
  note,
  trend,
  icon: Icon,
  spark,
  down = false,
  accent = "",
}: {
  label: string;
  value: string;
  note: string;
  trend: string;
  icon: LucideIcon;
  spark: number[];
  down?: boolean;
  accent?: string;
}) {
  return (
    <Surface className={`stat-card ${accent}`}>
      <div className="stat-top">
        <span>{label}</span>
        <span className="stat-icon">
          <Icon size={17} />
        </span>
      </div>
      <strong className="stat-value">{value}</strong>
      <div className="stat-bottom">
        <span className="positive">
          {down ? <TrendingDown size={13} /> : <TrendingUp size={13} />}
          {trend}
        </span>
        <small>{note}</small>
        <div className="sparkline">
          {spark.map((n, i) => (
            <i key={i} style={{ height: `${n}%` }} />
          ))}
        </div>
      </div>
    </Surface>
  );
}
function CategoryIcon({
  category,
  size = 18,
}: {
  category: string;
  size?: number;
}) {
  const Icon = categoryIcons[category] || CreditCard;
  return <Icon size={size} strokeWidth={1.8} />;
}
function TransactionRow({
  transaction,
  profile,
}: {
  transaction: Transaction;
  profile: FinanceState["profile"];
}) {
  return (
    <div className="transaction-row">
      <div className={`category-icon ${transaction.type}`}>
        <CategoryIcon category={transaction.category} />
      </div>
      <div className="transaction-name">
        <strong>{transaction.title}</strong>
        <small>
          {transaction.category} <span>·</span>{" "}
          {formatShortDate(transaction.date, profile.language)}
        </small>
      </div>
      <span className={`transaction-amount ${transaction.type}`}>
        {transaction.type === "income" ? "+" : "−"}
        {money(transaction.amount, profile.currency)}
      </span>
    </div>
  );
}
function TransactionsPage({
  transactions,
  allTransactions,
  search,
  setSearch,
  filter,
  setFilter,
  categoryFilter,
  setCategoryFilter,
  dateRange,
  setDateRange,
  sortBy,
  setSortBy,
  currency,
  dateFormat,
  language,
  openTransaction,
  removeTransaction,
}: {
  transactions: Transaction[];
  allTransactions: Transaction[];
  search: string;
  setSearch: (v: string) => void;
  filter: string;
  setFilter: (v: string) => void;
  categoryFilter: string;
  setCategoryFilter: (v: string) => void;
  dateRange: string;
  setDateRange: (v: string) => void;
  sortBy: string;
  setSortBy: (v: string) => void;
  currency: string;
  dateFormat: string;
  language: string;
  openTransaction: (t?: Transaction) => void;
  removeTransaction: (id: string) => void;
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;
  const pageCount = Math.max(1, Math.ceil(transactions.length / pageSize));
  const safePage = Math.min(currentPage, pageCount);
  const visibleTransactions = transactions.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );
  useEffect(
    () => setCurrentPage(1),
    [search, filter, categoryFilter, dateRange, sortBy, transactions.length],
  );
  const total = totals(allTransactions);
  return (
    <>
      <PageIntro
        title="Transactions"
        description="Every dollar has a story. Here are yours."
        action={
          <Button onClick={() => openTransaction()}>
            <Plus size={17} /> Add transaction
          </Button>
        }
      />
      <div className="summary-strip">
        <div>
          <span>Income</span>
          <strong className="positive">{money(total.income, currency)}</strong>
        </div>
        <div>
          <span>Expenses</span>
          <strong>{money(total.expense, currency)}</strong>
        </div>
        <div>
          <span>Transactions</span>
          <strong>{allTransactions.length}</strong>
        </div>
      </div>
      <Surface className="table-surface">
        <div className="table-toolbar">
          <label className="table-search">
            <Search size={16} />
            <input
              aria-label="Search transactions"
              placeholder="Search transactions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <div className="table-filters">
            <SlidersHorizontal size={15} />
            <select
              className="select-compact"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              aria-label="Filter transaction type"
            >
              <option>All types</option>
              <option>Income</option>
              <option>Expense</option>
            </select>
            <select
              className="select-compact"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter category"
            >
              <option>All categories</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <select
              className="select-compact"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              aria-label="Filter date range"
            >
              <option>All dates</option>
              <option>This month</option>
              <option>Last 30 days</option>
              <option>Last 90 days</option>
              <option>This year</option>
            </select>
            <select
              className="select-compact"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort transactions"
            >
              <option>Newest first</option>
              <option>Oldest first</option>
              <option>Amount high to low</option>
              <option>Amount low to high</option>
            </select>
          </div>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Transaction</th>
                <th>Category</th>
                <th>Date</th>
                <th>Type</th>
                <th className="amount-cell">Amount</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {visibleTransactions.map((t) => (
                <tr key={t.id}>
                  <td>
                    <div className="table-name">
                      <span className={`category-icon ${t.type}`}>
                        <CategoryIcon category={t.category} size={16} />
                      </span>
                      <strong>{t.title}</strong>
                    </div>
                  </td>
                  <td>{t.category}</td>
                  <td>{formatDisplayDate(t.date, dateFormat, language)}</td>
                  <td>
                    <span className={`type-pill ${t.type}`}>
                      {t.type === "income" ? "Income" : "Expense"}
                    </span>
                  </td>
                  <td className={`amount-cell ${t.type}`}>
                    {t.type === "income" ? "+" : "−"}
                    {money(t.amount, currency)}
                  </td>
                  <td>
                    <div className="row-actions">
                      <IconButton
                        label={`Edit ${t.title}`}
                        onClick={() => openTransaction(t)}
                      >
                        <Pencil size={15} />
                      </IconButton>
                      <IconButton
                        label={`Delete ${t.title}`}
                        onClick={() => removeTransaction(t.id)}
                      >
                        <Trash2 size={15} />
                      </IconButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {transactions.length === 0 && (
            <div className="empty-state">
              <div>
                <Search size={20} />
              </div>
              <strong>No transactions found</strong>
              <p>Try another search or add a transaction.</p>
            </div>
          )}
        </div>
        <div className="table-footer">
          <span>
            Showing{" "}
            <strong>
              {transactions.length ? (safePage - 1) * pageSize + 1 : 0}–
              {Math.min(safePage * pageSize, transactions.length)}
            </strong>{" "}
            of {transactions.length} transactions
          </span>
          <div className="pagination">
            <button
              disabled={safePage === 1}
              onClick={() => setCurrentPage(safePage - 1)}
              aria-label="Previous page"
            >
              ‹
            </button>
            <span>
              Page {safePage} of {pageCount}
            </span>
            <button
              disabled={safePage === pageCount}
              onClick={() => setCurrentPage(safePage + 1)}
              aria-label="Next page"
            >
              ›
            </button>
          </div>
        </div>
      </Surface>
    </>
  );
}
function PageIntro({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="page-intro">
      <div>
        <div className="eyebrow">MONEYFLOW / PERSONAL</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}
function BudgetsPage({
  state,
  monthTransactions,
  openBudget,
  removeBudget,
}: {
  state: FinanceState;
  monthTransactions: Transaction[];
  openBudget: (budget?: Budget) => void;
  removeBudget: (id: string) => void;
}) {
  const monthLabel = new Intl.DateTimeFormat(
    localeForLanguage(state.profile.language),
    { month: "long", year: "numeric" },
  ).format(new Date());
  const spent = spentByCategory(monthTransactions);
  const totalLimit = state.budgets.reduce((a, b) => a + b.limit, 0);
  const totalSpent = state.budgets.reduce(
    (a, b) => a + (spent[b.category] || 0),
    0,
  );
  return (
    <>
      <PageIntro
        title="Budgets"
        description="Give every dollar a purpose, without losing the plot."
        action={
          <Button onClick={() => openBudget()}>
            <Plus size={17} /> Create budget
          </Button>
        }
      />
      <div className="budget-summary-grid">
        <SummaryCard
          label="Monthly budget"
          value={money(totalLimit, state.profile.currency)}
          icon={Wallet}
        />
        <SummaryCard
          label="Spent this month"
          value={money(totalSpent, state.profile.currency)}
          icon={TrendingDown}
        />
        <SummaryCard
          label="Remaining"
          value={money(totalLimit - totalSpent, state.profile.currency)}
          icon={Sparkles}
        />
        <SummaryCard
          label="Overall used"
          value={`${totalLimit ? Math.round((totalSpent / totalLimit) * 100) : 0}%`}
          icon={Activity}
        />
      </div>
      <SectionHeading
        title="Your monthly budgets"
        subtitle="Stay intentional, not restrictive."
        action={<span className="period-pill">{monthLabel}</span>}
      />
      <div className="budget-cards">
        {state.budgets.map((b) => {
          const value = spent[b.category] || 0;
          const percent = Math.round((value / b.limit) * 100);
          const tone = percent > 90 ? "red" : percent >= 70 ? "amber" : "green";
          return (
            <Surface className="budget-card" key={b.id}>
              <div className="budget-card-head">
                <div className="category-icon">
                  <CategoryIcon category={b.category} />
                </div>
                <div className="budget-title">
                  <strong>{b.category}</strong>
                  <small>Monthly limit</small>
                </div>
                <div className="budget-actions">
                  <button
                    className="more-button"
                    aria-label={`Edit ${b.category} budget`}
                    onClick={() => openBudget(b)}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    className="more-button"
                    aria-label={`Delete ${b.category} budget`}
                    onClick={() => removeBudget(b.id)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              <div className="budget-amounts">
                <strong>
                  {money(value, state.profile.currency)} <small>spent</small>
                </strong>
                <span>
                  {money(b.limit, state.profile.currency)} <small>limit</small>
                </span>
              </div>
              <Progress value={percent} tone={tone} />
              <div className="budget-foot">
                <span className={tone}>{percent}% used</span>
                <span>
                  {percent > 100
                    ? `${money(value - b.limit, state.profile.currency)} over`
                    : `${money(b.limit - value, state.profile.currency)} left`}
                </span>
              </div>
            </Surface>
          );
        })}
        <button className="new-budget-card" onClick={() => openBudget()}>
          <span>
            <Plus size={20} />
          </span>
          <strong>Add another budget</strong>
          <small>Make a plan for a category</small>
        </button>
      </div>
    </>
  );
}
function SummaryCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: LucideIcon;
}) {
  return (
    <Surface className="summary-card">
      <span className="summary-icon">
        <Icon size={17} />
      </span>
      <span>{label}</span>
      <strong>{value}</strong>
    </Surface>
  );
}
function AnalyticsPage({
  current,
  state,
  period,
  setPeriod,
  categoryData,
}: {
  current: Transaction[];
  state: FinanceState;
  period: string;
  setPeriod: (p: string) => void;
  categoryData: {
    name: string;
    value: number;
    percent: number;
    color: string;
  }[];
}) {
  const totalsNow = totals(current);
  const savingsRate = totalsNow.income
    ? Math.round(
        ((totalsNow.income - totalsNow.expense) / totalsNow.income) * 100,
      )
    : 0;
  const data = [
    { month: "Jan", income: 4500, expenses: 2920, savings: 35 },
    { month: "Feb", income: 4800, expenses: 3140, savings: 34 },
    { month: "Mar", income: 4700, expenses: 2780, savings: 41 },
    { month: "Apr", income: 5100, expenses: 3500, savings: 31 },
    { month: "May", income: 5000, expenses: 3180, savings: 36 },
    { month: "Jun", income: 5400, expenses: 3450, savings: 36 },
    { month: "Jul", income: 5200, expenses: 3150, savings: 39 },
    { month: "Aug", income: 5600, expenses: 3510, savings: 37 },
    { month: "Sep", income: 5300, expenses: 3200, savings: 40 },
    { month: "Oct", income: 5700, expenses: 3480, savings: 39 },
    { month: "Nov", income: 5500, expenses: 3300, savings: 40 },
    { month: "Dec", income: 5880, expenses: 3590, savings: 39 },
  ];
  const visibleData =
    period === "This week" || period === "This month"
      ? data.slice(-1)
      : period === "Last 3 months"
        ? data.slice(-3)
        : period === "Last 6 months"
          ? data.slice(-6)
          : data;
  return (
    <>
      <PageIntro
        title="Analytics"
        description="A clearer view of the habits behind your money."
        action={
          <select
            className="select-compact period-select"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            aria-label="Analytics time period"
          >
            {[
              "This week",
              "This month",
              "Last 3 months",
              "Last 6 months",
              "This year",
            ].map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        }
      />
      <div className="analytics-kpis">
        <SummaryCard
          label="Income this month"
          value={money(totalsNow.income, state.profile.currency)}
          icon={ArrowDownLeft}
        />
        <SummaryCard
          label="Spent this month"
          value={money(totalsNow.expense, state.profile.currency)}
          icon={ArrowUpRight}
        />
        <SummaryCard
          label="Savings rate"
          value={`${savingsRate}%`}
          icon={Sparkles}
        />
      </div>
      <div className="analytics-grid">
        <Surface className="analytics-chart-card">
          <SectionHeading
            title="Income & expenses"
            subtitle="Monthly cash flow over the year"
          />
          <div className="analytics-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={visibleData} barGap={7}>
                <CartesianGrid
                  vertical={false}
                  stroke="#eef0ec"
                  strokeDasharray="3 5"
                />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#969d96", fontSize: 11 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#969d96", fontSize: 10 }}
                  tickFormatter={(v) =>
                    `${currencySymbol(state.profile.currency)}${v / 1000}k`
                  }
                />
                <Tooltip />
                <Bar dataKey="income" fill="#15986c" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expenses" fill="#e7b36c" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-legend">
            <span>
              <i className="legend-income" />
              Income
            </span>
            <span>
              <i className="legend-expense" />
              Expenses
            </span>
          </div>
        </Surface>
        <Surface className="analytics-donut-card">
          <SectionHeading title="Spending by category" subtitle="This month" />
          <div className="donut-wrap analytics-donut">
            <ResponsiveContainer width="100%" height={196}>
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  innerRadius={57}
                  outerRadius={78}
                  paddingAngle={4}
                  stroke="none"
                >
                  {categoryData.map((d, i) => (
                    <Cell
                      key={d.name}
                      fill={d.color || chartColors[i % chartColors.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-total">
              <strong>
                {money(totalsNow.expense, state.profile.currency)}
              </strong>
              <span>total spend</span>
            </div>
          </div>
          {categoryData.slice(0, 5).map((c, i) => (
            <div className="analytics-category" key={c.name}>
              <span>
                <i style={{ background: c.color || chartColors[i] }} />
                {c.name}
              </span>
              <strong>{c.percent}%</strong>
              <small>{money(c.value, state.profile.currency)}</small>
            </div>
          ))}
        </Surface>
        <Surface className="analytics-chart-card trend-card">
          <SectionHeading
            title="Monthly spending trend"
            subtitle="See your spending rhythm at a glance"
          />
          <div className="analytics-chart small-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={visibleData}>
                <defs>
                  <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#15986c" stopOpacity={0.2} />
                    <stop offset="1" stopColor="#15986c" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  vertical={false}
                  stroke="#eef0ec"
                  strokeDasharray="3 5"
                />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#969d96", fontSize: 11 }}
                />
                <YAxis hide />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="expenses"
                  stroke="#15986c"
                  fill="url(#trendFill)"
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Surface>
        <Surface className="savings-card">
          <div className="eyebrow">YOUR SAVINGS RATE</div>
          <div className="savings-number">
            {savingsRate}
            <small>%</small>
          </div>
          <p>
            You&apos;re keeping a healthy share of what you earn. A little
            consistency adds up.
          </p>
          <div className="savings-target">
            <span>Recommended goal</span>
            <strong>20%</strong>
          </div>
          <Progress value={Math.min(savingsRate, 100)} />
        </Surface>
      </div>
    </>
  );
}
function CalendarPage({
  state,
  calendarDate,
  monthChange,
  selectedDay,
  setSelectedDay,
  openTransaction,
}: {
  state: FinanceState;
  calendarDate: Date;
  monthChange: (n: number) => void;
  selectedDay: string | null;
  setSelectedDay: (d: string | null) => void;
  openTransaction: (t?: Transaction, date?: string) => void;
}) {
  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();
  const start = new Date(year, month, 1).getDay();
  const days = new Date(year, month + 1, 0).getDate();
  const byDay = state.transactions.filter((t) => {
    const d = new Date(`${t.date}T12:00:00`);
    return d.getMonth() === month && d.getFullYear() === year;
  });
  const dayTransactions = selectedDay
    ? byDay.filter((t) => t.date === selectedDay)
    : [];
  const todayISO = localDateISO();
  return (
    <>
      <PageIntro
        title="Financial calendar"
        description="See your money move, day by day."
        action={
          <Button
            onClick={() => openTransaction(undefined, selectedDay || undefined)}
          >
            <Plus size={17} /> Add transaction
          </Button>
        }
      />
      <div className="calendar-layout">
        <Surface className="calendar-surface">
          <div className="calendar-toolbar">
            <div>
              <h2>
                {new Intl.DateTimeFormat(
                  localeForLanguage(state.profile.language),
                  { month: "long", year: "numeric" },
                ).format(calendarDate)}
              </h2>
              <p>Income and expenses at a glance</p>
            </div>
            <div className="month-arrows">
              <IconButton
                label="Previous month"
                onClick={() => monthChange(-1)}
              >
                <ArrowLeft size={17} />
              </IconButton>
              <IconButton label="Next month" onClick={() => monthChange(1)}>
                <ArrowRight size={17} />
              </IconButton>
            </div>
          </div>
          <div className="calendar-grid">
            <div className="calendar-weekdays">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
            <div className="calendar-days">
              {Array.from({ length: start }, (_, i) => (
                <div className="calendar-day blank" key={`blank-${i}`} />
              ))}
              {Array.from({ length: days }, (_, i) => {
                const day = i + 1;
                const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
                const items = byDay.filter((t) => t.date === iso);
                const inc = items
                  .filter((t) => t.type === "income")
                  .reduce((a, t) => a + t.amount, 0);
                const out = items
                  .filter((t) => t.type === "expense")
                  .reduce((a, t) => a + t.amount, 0);
                return (
                  <button
                    key={iso}
                    onClick={() => setSelectedDay(iso)}
                    className={`calendar-day ${selectedDay === iso ? "selected" : ""} ${todayISO === iso ? "today" : ""}`}
                  >
                    <span className="day-number">{day}</span>
                    {items.length > 0 && (
                      <div className="calendar-markers">
                        <i className={inc ? "has-income" : ""} />
                        <i className={out ? "has-expense" : ""} />
                      </div>
                    )}
                    {items.length > 0 && (
                      <div className="calendar-day-total">
                        <span>{inc > 0 && `+${currencySymbol(state.profile.currency)}${Math.round(inc)}`}</span>
                        <span>{out > 0 && `−${currencySymbol(state.profile.currency)}${Math.round(out)}`}</span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="calendar-key">
            <span>
              <i className="has-income" />
              Income
            </span>
            <span>
              <i className="has-expense" />
              Expenses
            </span>
          </div>
        </Surface>
        <Surface className="day-detail">
          <div className="eyebrow">DAY OVERVIEW</div>
          <h2>
            {selectedDay
              ? formatLongDate(selectedDay, state.profile.language)
              : "Select a day"}
          </h2>
          {selectedDay ? (
            dayTransactions.length ? (
              <>
                <div className="day-list">
                  {dayTransactions.map((t) => (
                    <TransactionRow
                      key={t.id}
                      transaction={t}
                      profile={state.profile}
                    />
                  ))}
                </div>
                <Button
                  variant="soft"
                  onClick={() =>
                    openTransaction(undefined, selectedDay || undefined)
                  }
                >
                  Add on this day <Plus size={15} />
                </Button>
              </>
            ) : (
              <div className="calendar-empty">
                <div>
                  <Calendar size={20} />
                </div>
                <strong>A quiet day</strong>
                <p>No transactions recorded.</p>
                <Button
                  variant="soft"
                  onClick={() =>
                    openTransaction(undefined, selectedDay || undefined)
                  }
                >
                  Add transaction <Plus size={14} />
                </Button>
              </div>
            )
          ) : (
            <div className="calendar-empty">
              <div>
                <Calendar size={20} />
              </div>
              <strong>Choose a date</strong>
              <p>Pick any day to see its activity.</p>
            </div>
          )}
        </Surface>
      </div>
    </>
  );
}
function SettingsPage({
  settings,
  setSettings,
  saveProfile,
  exportCsv,
  resetData,
}: {
  settings: FinanceState["profile"];
  setSettings: (s: FinanceState["profile"]) => void;
  saveProfile: (e: FormEvent) => void;
  exportCsv: () => void;
  resetData: () => void;
}) {
  const field = (key: keyof typeof settings, label: string, type = "text") => (
    <label className="settings-field">
      <span>{label}</span>
      <input
        type={type}
        value={settings[key]}
        required={key === "name" || key === "email"}
        onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
      />
    </label>
  );
  const select = (
    key: keyof typeof settings,
    label: string,
    options: string[],
  ) => (
    <label className="settings-field">
      <span>{label}</span>
      <select
        value={settings[key]}
        onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
      >
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
  return (
    <>
      <PageIntro
        title="Settings"
        description="Make MoneyFlow feel a little more like yours."
      />
      <form onSubmit={saveProfile} className="settings-layout">
        <div className="settings-main">
          <Surface className="settings-panel">
            <div className="settings-panel-head">
              <div className="settings-panel-icon">
                <BriefcaseBusiness size={18} />
              </div>
              <div>
                <h2>Profile details</h2>
                <p>Your personal information and account preferences.</p>
              </div>
            </div>
            <div className="settings-avatar-row">
              <div className="avatar large-avatar">
                {settings.name
                  .trim()
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((n) => n[0]?.toUpperCase() ?? "")
                  .join("") || "U"}
              </div>
              <div>
                <strong>Profile initials</strong>
                <p>Generated from your name and shown across MoneyFlow.</p>
              </div>
            </div>
            <div className="settings-fields">
              {field("name", "Full name")}
              {field("email", "Email address", "email")}
            </div>
          </Surface>
          <Surface className="settings-panel">
            <div className="settings-panel-head">
              <div className="settings-panel-icon">
                <SlidersHorizontal size={18} />
              </div>
              <div>
                <h2>Preferences</h2>
                <p>Set the defaults that work best for you.</p>
              </div>
            </div>
            <div className="settings-fields">
              {select("currency", "Currency", [
                "USD",
                "EUR",
                "GBP",
                "CAD",
                "AUD",
              ])}
              {select("dateFormat", "Date format", [
                "MMM d, yyyy",
                "MM/dd/yyyy",
                "dd/MM/yyyy",
              ])}
              {select("language", "Language", [
                "English",
                "Español",
                "Français",
              ])}
              {select("theme", "Appearance", ["Light", "Dark"])}
            </div>
            <div className="settings-submit">
              <Button type="submit">
                <Check size={15} /> Save changes
              </Button>
            </div>
          </Surface>
        </div>
        <div className="settings-side">
          <Surface className="settings-panel">
            <div className="settings-panel-head">
              <div className="settings-panel-icon">
                <Download size={18} />
              </div>
              <div>
                <h2>Your data</h2>
                <p>Take your information with you.</p>
              </div>
            </div>
            <div className="data-action">
              <div>
                <strong>Export transactions</strong>
                <p>Download a CSV of your activity.</p>
              </div>
              <Button variant="soft" onClick={exportCsv}>
                <Download size={15} /> Export
              </Button>
            </div>
          </Surface>
          <Surface className="settings-panel danger-panel">
            <div className="settings-panel-head">
              <div className="settings-panel-icon danger-icon">
                <Trash2 size={18} />
              </div>
              <div>
                <h2>Reset sample data</h2>
                <p>Restore the original demo experience.</p>
              </div>
            </div>
            <p className="danger-description">
              This removes your saved changes from this browser and reloads the
              sample transactions and budgets.
            </p>
            <Button variant="plain" onClick={resetData}>
              Reset data
            </Button>
          </Surface>
          <div className="privacy-note">
            <span>
              <Check size={14} />
            </span>
            <p>
              Your finance data stays in this browser. This demo isn&apos;t
              connected to a bank or financial institution.
            </p>
          </div>
        </div>
      </form>
    </>
  );
}
function NotificationPage({
  state,
  markRead,
  deleteNotification,
}: {
  state: FinanceState;
  markRead: (id: string) => void;
  deleteNotification: (id: string) => void;
}) {
  const unreadCount = state.notifications.filter((n) => !n.read).length;
  const latestDate = state.notifications.reduce(
    (latest, n) => (n.date > latest ? n.date : latest),
    "",
  );
  return (
    <>
      <PageIntro
        title="Notifications"
        description="Stay on top of your account activity."
      />
      <div className="summary-strip">
        <div>
          <span>Unread</span>
          <strong>{unreadCount}</strong>
        </div>
        <div>
          <span>Total</span>
          <strong>{state.notifications.length}</strong>
        </div>
      </div>
      <Surface className="notifications-surface">
        <SectionHeading
          title="Recent activity"
          subtitle={
            latestDate
              ? `Last activity ${formatDisplayDate(latestDate, state.profile.dateFormat, state.profile.language)}`
              : "No recent activity."
          }
        />
        {state.notifications.length === 0 ? (
          <div className="empty-state">
            <Bell size={32} />
            <p>No notifications yet.</p>
          </div>
        ) : (
          <div className="notification-list">
            {state.notifications.map((n) => (
              <div
                key={n.id}
                className={`notification-row ${n.read ? "" : "notification-unread"}`}
              >
                <div className={`notification-icon ${n.type}`}>
                  {n.type === "income" ? (
                    <ArrowDownLeft size={14} />
                  ) : n.type === "expense" ? (
                    <ArrowUpRight size={14} />
                  ) : (
                    <Bell size={14} />
                  )}
                </div>
                <div className="notification-content">
                  <div className="notification-title">{n.title}</div>
                  <div className="notification-message">{n.message}</div>
                  <div className="notification-time">
                    {formatDisplayDate(
                      n.date,
                      state.profile.dateFormat,
                      state.profile.language,
                    )}
                  </div>
                </div>
                <div className="notification-actions">
                  {!n.read && (
                    <button
                      className="more-button"
                      onClick={() => markRead(n.id)}
                      aria-label="Mark as read"
                    >
                      <Check size={13} />
                    </button>
                  )}
                  <button
                    className="more-button"
                    onClick={() => deleteNotification(n.id)}
                    aria-label="Delete notification"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Surface>
    </>
  );
}
function TransactionDialog({
  editing,
  initialDate,
  currency,
  onClose,
  onSave,
}: {
  editing: Transaction | null;
  initialDate: string;
  currency: string;
  onClose: () => void;
  onSave: (data: TransactionForm) => void;
}) {
  const form = useForm<TransactionFormInput, unknown, TransactionForm>({
    resolver: zodResolver(transactionSchema),
    defaultValues: editing
      ? { ...editing, description: editing.description || "" }
      : {
          title: "",
          amount: 0,
          type: "expense",
          category: "Food & dining",
          date: initialDate,
          description: "",
        },
  });
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="transaction-dialog-title"
      >
        <div className="dialog-head">
          <div>
            <div className="eyebrow">MONEYFLOW / ACTIVITY</div>
            <h2 id="transaction-dialog-title">
              {editing ? "Edit transaction" : "Add a transaction"}
            </h2>
            <p>Keep your finances up to date.</p>
          </div>
          <IconButton label="Close dialog" onClick={onClose}>
            <X size={18} />
          </IconButton>
        </div>
        <form onSubmit={form.handleSubmit(onSave)} className="dialog-form">
          <label className="form-field full-field">
            <span>Transaction name</span>
            <input
              autoFocus
              placeholder="e.g. Weekly groceries"
              {...form.register("title")}
            />
            {form.formState.errors.title && (
              <small className="field-error">
                {form.formState.errors.title.message}
              </small>
            )}
          </label>
          <div className="form-field full-field">
            <span>Type</span>
            <div className="type-toggle">
              <button
                type="button"
                className={
                  form.watch("type") === "expense"
                    ? "chosen expense-choice"
                    : ""
                }
                onClick={() => form.setValue("type", "expense")}
              >
                <ArrowUpRight size={15} /> Expense
              </button>
              <button
                type="button"
                className={
                  form.watch("type") === "income" ? "chosen income-choice" : ""
                }
                onClick={() => form.setValue("type", "income")}
              >
                <ArrowDownLeft size={15} /> Income
              </button>
            </div>
          </div>
          <label className="form-field">
            <span>Amount</span>
            <div className="amount-input">
              <span>{currencySymbol(currency)}</span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                {...form.register("amount")}
              />
            </div>
            {form.formState.errors.amount && (
              <small className="field-error">
                {form.formState.errors.amount.message}
              </small>
            )}
          </label>
          <label className="form-field">
            <span>Category</span>
            <select {...form.register("category")}>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            {form.formState.errors.category && (
              <small className="field-error">
                {form.formState.errors.category.message}
              </small>
            )}
          </label>
          <label className="form-field">
            <span>Date</span>
            <input type="date" {...form.register("date")} />
            {form.formState.errors.date && (
              <small className="field-error">
                {form.formState.errors.date.message}
              </small>
            )}
          </label>
          <label className="form-field full-field">
            <span>
              Description <small>Optional</small>
            </span>
            <textarea
              rows={2}
              placeholder="Add a note..."
              {...form.register("description")}
            />
          </label>
          <div className="dialog-actions full-field">
            <Button variant="soft" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              {editing ? "Save changes" : "Add transaction"}{" "}
              <ArrowRight size={15} />
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
function BudgetDialog({
  editing,
  budgets,
  currency,
  onClose,
  onSave,
}: {
  editing: Budget | null;
  budgets: Budget[];
  currency: string;
  onClose: () => void;
  onSave: (data: BudgetForm) => void;
}) {
  const form = useForm<BudgetFormInput, unknown, BudgetForm>({
    resolver: zodResolver(budgetSchema),
    defaultValues: editing || {
      category:
        categories.find((c) => !budgets.some((b) => b.category === c)) ||
        categories[0],
      limit: 0,
    },
  });
  const available = categories.filter(
    (c) => !budgets.some((b) => b.category === c) || c === editing?.category,
  );
  const noneAvailable = available.length === 0;
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        className="dialog compact-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="budget-dialog-title"
      >
        <div className="dialog-head">
          <div>
            <div className="eyebrow">SPENDING PLAN</div>
            <h2 id="budget-dialog-title">
              {editing ? "Edit budget" : "Create a budget"}
            </h2>
            <p>Choose a monthly limit that feels realistic.</p>
          </div>
          <IconButton label="Close dialog" onClick={onClose}>
            <X size={18} />
          </IconButton>
        </div>
        <form onSubmit={form.handleSubmit(onSave)} className="dialog-form">
          {noneAvailable ? (
            <p className="field-error full-field">
              Every category already has a budget. Edit an existing budget
              instead.
            </p>
          ) : (
            <>
              <label className="form-field full-field">
                <span>Category</span>
                <select {...form.register("category")}>
                  {available.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                {form.formState.errors.category && (
                  <small className="field-error">
                    {form.formState.errors.category.message}
                  </small>
                )}
              </label>
              <label className="form-field full-field">
                <span>Monthly limit</span>
                <div className="amount-input">
                  <span>{currencySymbol(currency)}</span>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    placeholder="0.00"
                    {...form.register("limit")}
                  />
                </div>
                {form.formState.errors.limit && (
                  <small className="field-error">
                    {form.formState.errors.limit.message}
                  </small>
                )}
              </label>
            </>
          )}
          <div className="dialog-actions full-field">
            <Button variant="soft" onClick={onClose}>
              Cancel
            </Button>
            {!noneAvailable && (
              <Button type="submit">
                {editing ? "Save budget" : "Create budget"}{" "}
                <ArrowRight size={15} />
              </Button>
            )}
          </div>
        </form>
      </section>
    </div>
  );
}
