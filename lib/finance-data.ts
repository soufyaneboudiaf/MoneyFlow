export type TransactionType = 'income' | 'expense'
export type Transaction = { id: string; title: string; category: string; date: string; amount: number; type: TransactionType; description?: string }
export type Budget = { id: string; category: string; limit: number }
export type FinanceState = { transactions: Transaction[]; budgets: Budget[]; profile: { name: string; email: string; currency: string; dateFormat: string; language: string; theme: string } }

const today = new Date()
const month = today.getUTCMonth()
const year = today.getUTCFullYear()
const date = (day: number, offset = 0) => new Date(Date.UTC(year, month + offset, day)).toISOString().slice(0, 10)

export const initialFinanceState: FinanceState = {
  profile: { name: 'Alex Morgan', email: 'alex.morgan@email.com', currency: 'USD', dateFormat: 'MMM d, yyyy', language: 'English', theme: 'Light' },
  budgets: [
    { id: 'b1', category: 'Housing', limit: 1800 }, { id: 'b2', category: 'Food & dining', limit: 650 },
    { id: 'b3', category: 'Shopping', limit: 400 }, { id: 'b4', category: 'Transportation', limit: 320 },
    { id: 'b5', category: 'Entertainment', limit: 220 }, { id: 'b6', category: 'Health', limit: 180 },
  ],
  transactions: [
    { id: 't1', title: 'Monthly salary', category: 'Salary', date: date(1), amount: 5200, type: 'income' },
    { id: 't2', title: 'Apartment rent', category: 'Housing', date: date(2), amount: 1650, type: 'expense' },
    { id: 't3', title: 'Whole Foods Market', category: 'Food & dining', date: date(3), amount: 86.42, type: 'expense' },
    { id: 't4', title: 'Freelance project', category: 'Side income', date: date(5), amount: 680, type: 'income' },
    { id: 't5', title: 'Metro card refill', category: 'Transportation', date: date(6), amount: 48, type: 'expense' },
    { id: 't6', title: 'Dinner at Bar Primi', category: 'Food & dining', date: date(7), amount: 74.8, type: 'expense' },
    { id: 't7', title: 'New running shoes', category: 'Shopping', date: date(8), amount: 128, type: 'expense' },
    { id: 't8', title: 'Netflix subscription', category: 'Entertainment', date: date(9), amount: 15.99, type: 'expense' },
    { id: 't9', title: 'Electricity bill', category: 'Housing', date: date(10), amount: 92.3, type: 'expense' },
    { id: 't10', title: 'Pharmacy', category: 'Health', date: date(11), amount: 32.5, type: 'expense' },
    { id: 't11', title: 'Coffee & Co.', category: 'Food & dining', date: date(12), amount: 8.5, type: 'expense' },
    { id: 't12', title: 'Client reimbursement', category: 'Side income', date: date(13), amount: 145, type: 'income' },
    { id: 't13', title: 'Uber ride', category: 'Transportation', date: date(14), amount: 22.4, type: 'expense' },
    { id: 't14', title: 'Weekend groceries', category: 'Food & dining', date: date(15), amount: 63.12, type: 'expense' },
    { id: 't15', title: 'Bookshop', category: 'Shopping', date: date(17), amount: 28.75, type: 'expense' },
    { id: 't16', title: 'Gym membership', category: 'Health', date: date(18), amount: 49, type: 'expense' },
    { id: 't17', title: 'Concert tickets', category: 'Entertainment', date: date(19), amount: 96, type: 'expense' },
    { id: 't18', title: 'Monthly salary', category: 'Salary', date: date(1, -1), amount: 5100, type: 'income' },
    { id: 't19', title: 'Apartment rent', category: 'Housing', date: date(2, -1), amount: 1650, type: 'expense' },
    { id: 't20', title: 'Groceries', category: 'Food & dining', date: date(6, -1), amount: 420, type: 'expense' },
  ],
}

export const categories = ['Housing', 'Food & dining', 'Shopping', 'Transportation', 'Entertainment', 'Health', 'Utilities', 'Salary', 'Side income', 'Other']
export const currencySymbol = (currency: string) => ({ USD: '$', EUR: '€', GBP: '£', CAD: 'CA$', AUD: 'A$' }[currency] || '$')
export const money = (amount: number, currency = 'USD') => `${currencySymbol(currency)}${Math.abs(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
export const currentMonthTransactions = (transactions: Transaction[], asOfDate = new Date().toISOString().slice(0, 10)) => { const [currentYear, currentMonth] = asOfDate.split('-').map(Number); return transactions.filter(t => { const [year, month] = t.date.split('-').map(Number); return month === currentMonth && year === currentYear }) }
export const totals = (transactions: Transaction[]) => transactions.reduce((a, t) => { a[t.type] += t.amount; return a }, { income: 0, expense: 0 })
export const spentByCategory = (transactions: Transaction[]) => transactions.filter(t => t.type === 'expense').reduce<Record<string, number>>((a, t) => { a[t.category] = (a[t.category] || 0) + t.amount; return a }, {})
