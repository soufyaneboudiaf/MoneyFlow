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
<<<<<<< HEAD
      <span className="flex items-center justify-center w-5 h-5 rounded-full bg-secondary/50 text-xs font-bold">{icon}</span>
=======
      <span className="flex items-center justify-center w-5 h-5 rounded-full bg-secondary/50 text-primary text-xs font-bold">{icon}</span>
>>>>>>> 0411728486d0577d245203745d7ae86170bf3824
      <span>{label}</span>
    </button>
  )
}

export const GoogleIcon = () => (
<<<<<<< HEAD
  <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
=======
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-current">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.19v2.77c3.66 3.54 9.34 3.54 13.01 0v-2.77h-3.82c-.61-.97-.97-2.11-.97-3.31 0-1.21.32-2.35.97-3.31H2.19v-2.77c3.76 3.54 9.34 3.54 13.01 0v2.77h3.82c-.61.97-.97 2.11-.97 3.31 0 1.2.36 2.34.97 3.31h3.82v2.77z" fill="#34A853"/>
    <path d="M11.84 9.24c-.97-.57-2.22-.9-3.54-.9-2.86 0-5.29 1.93-6.16 4.53H2.19v2.77c.87 2.6 3.3 4.53 6.16 4.53 2.86 0 5.29-1.93 6.16-4.53h1.49z" fill="#FBBC05"/>
    <path d="M5.84 14.29c.66-2.6 3.09-4.53 6.16-4.53 1.32 0 2.57.33 3.54.9v1.72h-3.57c-.87-2.59-3.3-4.52-6.16-4.52-2.86 0-5.29 1.93-6.16 4.53H2.19v-2.77z" fill="#EA4335"/>
  </svg>
>>>>>>> 0411728486d0577d245203745d7ae86170bf3824
)

export function Divider({ text }: { text: string }) {
  return (
<<<<<<< HEAD
    <div className="relative my-6 flex items-center gap-2">
      <div className="flex-1 border-t border-border"></div>
      <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">{text}</span>
      <div className="flex-1 border-t border-border"></div>
=======
    <div className="relative my-6">
      <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border"></span></div>
      <span className="px-2 text-xs font-medium text-muted-foreground bg-card">{text}</span>
>>>>>>> 0411728486d0577d245203745d7ae86170bf3824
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
