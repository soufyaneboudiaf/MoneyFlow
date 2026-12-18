import type { FinanceState } from "./finance-data";

const STORAGE_PREFIX = "moneyflow-finance-v2";

const storageKey = (userId: string) => `${STORAGE_PREFIX}:${userId}`;

export function loadFinanceState(userId: string): FinanceState | null {
  try {
    const value = window.localStorage.getItem(storageKey(userId));
    return value ? (JSON.parse(value) as FinanceState) : null;
  } catch {
    return null;
  }
}

export function saveFinanceState(userId: string, state: FinanceState): void {
  window.localStorage.setItem(storageKey(userId), JSON.stringify(state));
}
