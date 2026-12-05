'use client'

import { ArrowLeft, Mail, Lock, User } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'

type AuthLayoutProps = { title: string; subtitle: string; children: React.ReactNode }

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md">
        <div className="surface p-8 mb-8">
          <Link href="/" className="inline-flex items-center gap-2 text-primary font-semibold text-sm mb-6 hover:opacity-80 transition-opacity">
            <ArrowLeft size={16} strokeWidth={1.6} /> Back to MoneyFlow
          </Link>
          <div className="mb-2">
            <div className="text-primary font-semibold text-xs tracking-wider uppercase mb-1">MoneyFlow / Auth</div>
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            <p className="text-muted-foreground text-sm mt-1">{subtitle}</p>
          </div>
          <div className="mt-8">{children}</div>
        </div>
        <div className="text-center text-muted-foreground text-sm">
          MoneyFlow — frontend demo. No real backend or database.
        </div>
      </div>
    </div>
  )
}

type FormFieldProps = {
  label: string
  id: string
  type?: string
  placeholder?: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  error?: string
  icon?: React.ReactNode
  required?: boolean
}

export function FormField({ label, id, type = 'text', placeholder, value, onChange, error, icon, required }: FormFieldProps) {
  return (
    <div className="form-field mb-5">
      <div className="flex items-center gap-2 text-xs font-medium text-foreground/80 mb-2">
        {icon && <span className="text-primary">{icon}</span>}
        <span>{label}</span>
        {required && <span className="text-destructive">*</span>}
      </div>
      <input
        id={id}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="w-full h-10 border border-border rounded-lg bg-card px-3 text-sm text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50"
      />
      {error && <p className="text-destructive text-xs mt-1">{error}</p>}
    </div>
  )
}

type SocialButtonProps = { onClick: () => void; label: string; icon: React.ReactNode; disabled?: boolean }

export function SocialButton({ onClick, label, icon, disabled }: SocialButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="w-full flex items-center justify-center gap-2 h-10 border border-border rounded-lg bg-card px-3 text-sm text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 hover:bg-secondary transition-colors disabled:cursor-not-allowed disabled:opacity-50"
    >
      <span className="flex items-center justify-center w-5 h-5 rounded-full bg-secondary/50 text-xs font-bold">{icon}</span>
      <span>{label}</span>
    </button>
  )
}

export const GoogleIcon = () => (
  <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
)

export function Divider({ text }: { text: string }) {
  return (
    <div className="relative my-6 flex items-center gap-2">
      <div className="flex-1 border-t border-border"></div>
      <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">{text}</span>
      <div className="flex-1 border-t border-border"></div>
    </div>
  )
}

export type AuthMode = 'login' | 'signup'

export function AuthModeToggle({ mode, setMode }: { mode: AuthMode; setMode: (m: AuthMode) => void }) {
  const isLogin = mode === 'login'
  return (
    <p className="text-center text-sm text-muted-foreground mt-8">
      {isLogin ? "Don't have an account? " : 'Already have an account? '}
      <button
        onClick={() => setMode(isLogin ? 'signup' : 'login')}
        className="text-primary font-semibold hover:underline cursor-pointer"
      >
        {isLogin ? 'Sign up' : 'Sign in'}
      </button>
    </p>
  )
}
