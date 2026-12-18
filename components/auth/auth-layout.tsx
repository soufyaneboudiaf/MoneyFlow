"use client";

type AuthLayoutProps = {
  title: string;
  subtitle: string;
  children: React.ReactNode;
};

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <img
        src="/auth-finance.svg"
        alt="Illustration of a personal finance dashboard with a cash flow chart, spending breakdown, and monthly budgets"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0f2d20]/92 via-[#0f2d20]/60 to-[#0f2d20]/30" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0f2d20]/50 via-transparent to-[#0f2d20]/20" />

      <div className="relative z-10 flex min-h-screen flex-col justify-between gap-8 p-6 text-white sm:p-8 lg:p-12">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-white/15 backdrop-blur-sm">
            <span className="h-3 w-3 rounded-full bg-[#5dbb93]" />
          </span>
          <span className="text-lg font-semibold tracking-tight">
            moneyflow
          </span>
        </div>
        <div className="hidden max-w-sm xl:block">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/70">
            Your money, in focus
          </p>
          <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-tight">
            Every dollar has a story. Understand yours.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-white/75">
            Track income and expenses, set monthly budgets, and see where your
            money goes — all in one calm place.
          </p>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-4 py-16">
        <div className="pointer-events-auto w-full max-w-md">
          <div className="surface p-8 shadow-2xl">
            <div className="mb-2">
              <div className="text-primary font-semibold text-xs tracking-wider uppercase mb-1">
                MoneyFlow / Auth
              </div>
              <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
              <p className="text-muted-foreground text-sm mt-1">{subtitle}</p>
            </div>
            <div className="mt-8">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

type FormFieldProps = {
  label: string;
  id: string;
  type?: string;
  placeholder?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  icon?: React.ReactNode;
  required?: boolean;
};

export function FormField({
  label,
  id,
  type = "text",
  placeholder,
  value,
  onChange,
  error,
  icon,
  required,
}: FormFieldProps) {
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
  );
}

type SocialButtonProps = {
  onClick: () => void;
  label: string;
  icon: React.ReactNode;
  disabled?: boolean;
};

export function SocialButton({
  onClick,
  label,
  icon,
  disabled,
}: SocialButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="w-full flex items-center justify-center gap-2 h-10 border border-border rounded-lg bg-card px-3 text-sm text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 hover:bg-secondary transition-colors disabled:cursor-not-allowed disabled:opacity-50"
    >
      <span className="flex items-center justify-center w-5 h-5 rounded-full bg-secondary/50 text-xs font-bold">
        {icon}
      </span>
      <span>{label}</span>
    </button>
  );
}

export const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="w-5 h-5">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.86c2.26-2.09 3.56-5.17 3.56-8.87Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A11.99 11.99 0 0 0 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.27 14.29A7.2 7.2 0 0 1 4.9 12c0-.8.13-1.57.37-2.29V6.62H1.29a11.99 11.99 0 0 0 0 10.76l3.98-3.09Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0A11.99 11.99 0 0 0 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75Z"
    />
  </svg>
);

export function Divider({ text }: { text: string }) {
  return (
    <div className="relative my-6 flex items-center gap-2">
      <div className="flex-1 border-t border-border"></div>
      <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">
        {text}
      </span>
      <div className="flex-1 border-t border-border"></div>
    </div>
  );
}

export type AuthMode = "login" | "signup";

export function AuthModeToggle({
  mode,
  setMode,
}: {
  mode: AuthMode;
  setMode: (m: AuthMode) => void;
}) {
  const isLogin = mode === "login";
  return (
    <p className="text-center text-sm text-muted-foreground mt-8">
      {isLogin ? "Don't have an account? " : "Already have an account? "}
      <button
        onClick={() => setMode(isLogin ? "signup" : "login")}
        className="text-primary font-semibold hover:underline cursor-pointer"
      >
        {isLogin ? "Sign up" : "Sign in"}
      </button>
    </p>
  );
}
