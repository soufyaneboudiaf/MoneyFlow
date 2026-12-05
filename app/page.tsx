'use client'

import { AuthProvider, useAuth } from '@/components/auth/auth-context'
import FinanceApp from '@/components/moneyflow/finance-app'
import AuthPage from '@/components/auth/auth-page'
import { Loader2 } from 'lucide-react'

function AppShell() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={28} className="text-primary animate-spin" />
          <p className="text-sm text-muted-foreground">Loading session…</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return <AuthPage />
  }

  return <FinanceApp initialState={{ profile: { name: user.name, email: user.email, currency: 'USD', dateFormat: 'MMM d, yyyy', language: 'English', theme: 'Light' }, budgets: [], transactions: [] }} asOfDate={new Date().toISOString().slice(0, 10)} />
}

export default function Page() {
  return <AuthProvider><AppShell /></AuthProvider>
}
