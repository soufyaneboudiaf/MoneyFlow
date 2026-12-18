import type {
  Budget,
  FinanceState,
  Notification,
  Transaction,
} from "./finance-data";

const STORAGE_PREFIX = "moneyflow-finance-v2";

const storageKey = (userId: string) => `${STORAGE_PREFIX}:${userId}`;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === "string" && value.length > 0;

const isISODate = (value: unknown): value is string =>
  typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);

const parseTransaction = (value: unknown): Transaction | null => {
  if (!isRecord(value)) return null;
  const { id, title, category, date, amount, type, description } = value;
  if (
    !isNonEmptyString(id) ||
    !isNonEmptyString(title) ||
    !isNonEmptyString(category) ||
    !isISODate(date) ||
    typeof amount !== "number" ||
    !Number.isFinite(amount) ||
    amount <= 0 ||
    (type !== "income" && type !== "expense")
  ) {
    return null;
  }
  return {
    id,
    title,
    category,
    date,
    amount,
    type,
    ...(typeof description === "string" && description
      ? { description }
      : {}),
  };
};

const parseBudget = (value: unknown): Budget | null => {
  if (!isRecord(value)) return null;
  const { id, category, limit } = value;
  if (
    !isNonEmptyString(id) ||
    !isNonEmptyString(category) ||
    typeof limit !== "number" ||
    !Number.isFinite(limit) ||
    limit <= 0
  ) {
    return null;
  }
  return { id, category, limit };
};

const parseNotification = (value: unknown): Notification | null => {
  if (!isRecord(value)) return null;
  const { id, title, message, type, date, read } = value;
  if (
    !isNonEmptyString(id) ||
    !isNonEmptyString(title) ||
    typeof message !== "string" ||
    !isISODate(date) ||
    typeof read !== "boolean" ||
    (type !== "income" && type !== "expense" && type !== "info")
  ) {
    return null;
  }
  return { id, title, message, type, date, read };
};

/**
 * localStorage is user-editable and may hold data from an older app version,
 * so every field is validated before it reaches React state.
 */
export function sanitizeFinanceState(value: unknown): FinanceState | null {
  if (!isRecord(value)) return null;
  const profile = value.profile;
  if (!isRecord(profile)) return null;
  const { name, email, currency, dateFormat, language, theme } = profile;
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    !isNonEmptyString(currency) ||
    !isNonEmptyString(dateFormat) ||
    !isNonEmptyString(language) ||
    (theme !== "Light" && theme !== "Dark")
  ) {
    return null;
  }
  const transactions = Array.isArray(value.transactions)
    ? value.transactions
        .map(parseTransaction)
        .filter((t): t is Transaction => t !== null)
    : null;
  const budgets = Array.isArray(value.budgets)
    ? value.budgets.map(parseBudget).filter((b): b is Budget => b !== null)
    : null;
  const notifications = Array.isArray(value.notifications)
    ? value.notifications
        .map(parseNotification)
        .filter((n): n is Notification => n !== null)
    : [];
  if (!transactions || !budgets) return null;
  return {
    transactions,
    budgets,
    notifications,
    profile: { name, email, currency, dateFormat, language, theme },
  };
}

export function loadFinanceState(userId: string): FinanceState | null {
  if (!userId) return null;
  try {
    const value = window.localStorage.getItem(storageKey(userId));
    if (!value) return null;
    return sanitizeFinanceState(JSON.parse(value));
  } catch {
    return null;
  }
}

export function saveFinanceState(userId: string, state: FinanceState): void {
  window.localStorage.setItem(storageKey(userId), JSON.stringify(state));
}
