import type { FinanceState } from './finance-data'

const STORAGE_KEY = 'moneyflow-finance-v1'

export function loadFinanceState(): FinanceState | null {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY)
    return value ? (JSON.parse(value) as FinanceState) : null
  } catch {
    return null
  }
}

export function saveFinanceState(state: FinanceState): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}
