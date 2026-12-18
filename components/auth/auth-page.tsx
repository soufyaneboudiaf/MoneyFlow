"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, Lock, User } from "lucide-react";
import { useAuth } from "./auth-context";
import {
  AuthLayout,
  SocialButton,
  GoogleIcon,
  Divider,
  AuthModeToggle,
} from "./auth-layout";

const credentialsSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

const signupSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export default function AuthPage() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [pending, setPending] = useState(false);
  const { login, signup, loginWithGoogle } = useAuth();

  const loginForm = useForm<z.infer<typeof credentialsSchema>>({
    resolver: zodResolver(credentialsSchema),
    defaultValues: { email: "", password: "" },
  });

  const signupForm = useForm<z.infer<typeof signupSchema>>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  const handleLogin = async (data: z.infer<typeof credentialsSchema>) => {
    setPending(true);
    try {
      await login(data.email, data.password);
    } finally {
      setPending(false);
    }
  };

  const handleSignup = async (data: z.infer<typeof signupSchema>) => {
    setPending(true);
    try {
      await signup(data.name, data.email, data.password);
    } finally {
      setPending(false);
    }
  };

  const handleGoogle = async () => {
    setPending(true);
    try {
      await loginWithGoogle();
    } finally {
      setPending(false);
    }
  };

  const title = mode === "login" ? "Welcome back" : "Create account";
  const subtitle =
    mode === "login"
      ? "Sign in to your MoneyFlow account"
      : "Join MoneyFlow to manage your finances";

  return (
    <AuthLayout title={title} subtitle={subtitle}>
      {mode === "login" ? (
        <form
          onSubmit={loginForm.handleSubmit(handleLogin)}
          className="space-y-5"
        >
          <div className="form-field mb-5">
            <div className="flex items-center gap-2 text-xs font-medium text-foreground/80 mb-2">
              <Mail size={16} strokeWidth={1.4} className="text-primary" />
              <span>Email address</span>
              <span className="text-destructive">*</span>
            </div>
            <input
              id="email"
              type="email"
              autoComplete="email"
              aria-label="Email address"
              placeholder="you@email.com"
              {...loginForm.register("email")}
              className="w-full h-10 border border-border rounded-lg bg-card px-3 text-sm text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50"
            />
            {loginForm.formState.errors.email && (
              <p className="text-destructive text-xs mt-1">
                {loginForm.formState.errors.email.message}
              </p>
            )}
          </div>
          <div className="form-field mb-5">
            <div className="flex items-center gap-2 text-xs font-medium text-foreground/80 mb-2">
              <Lock size={16} strokeWidth={1.4} className="text-primary" />
              <span>Password</span>
              <span className="text-destructive">*</span>
            </div>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              aria-label="Password"
              placeholder="••••••••"
              {...loginForm.register("password")}
              className="w-full h-10 border border-border rounded-lg bg-card px-3 text-sm text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50"
            />
            {loginForm.formState.errors.password && (
              <p className="text-destructive text-xs mt-1">
                {loginForm.formState.errors.password.message}
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={pending}
            className="w-full button button-primary"
          >
            {pending ? "Signing in…" : "Sign in"}
          </button>
          <Divider text="Or continue with" />
          <SocialButton
            onClick={handleGoogle}
            disabled={pending}
            label="Continue with Google"
            icon={<GoogleIcon />}
          />
        </form>
      ) : (
        <form
          onSubmit={signupForm.handleSubmit(handleSignup)}
          className="space-y-5"
        >
          <div className="form-field mb-5">
            <div className="flex items-center gap-2 text-xs font-medium text-foreground/80 mb-2">
              <User size={16} strokeWidth={1.4} className="text-primary" />
              <span>Full name</span>
              <span className="text-destructive">*</span>
            </div>
            <input
              id="name"
              type="text"
              autoComplete="name"
              aria-label="Full name"
              placeholder="Alex Morgan"
              {...signupForm.register("name")}
              className="w-full h-10 border border-border rounded-lg bg-card px-3 text-sm text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50"
            />
            {signupForm.formState.errors.name && (
              <p className="text-destructive text-xs mt-1">
                {signupForm.formState.errors.name.message}
              </p>
            )}
          </div>
          <div className="form-field mb-5">
            <div className="flex items-center gap-2 text-xs font-medium text-foreground/80 mb-2">
              <Mail size={16} strokeWidth={1.4} className="text-primary" />
              <span>Email address</span>
              <span className="text-destructive">*</span>
            </div>
            <input
              id="email"
              type="email"
              autoComplete="email"
              aria-label="Email address"
              placeholder="you@email.com"
              {...signupForm.register("email")}
              className="w-full h-10 border border-border rounded-lg bg-card px-3 text-sm text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50"
            />
            {signupForm.formState.errors.email && (
              <p className="text-destructive text-xs mt-1">
                {signupForm.formState.errors.email.message}
              </p>
            )}
          </div>
          <div className="form-field mb-5">
            <div className="flex items-center gap-2 text-xs font-medium text-foreground/80 mb-2">
              <Lock size={16} strokeWidth={1.4} className="text-primary" />
              <span>Password</span>
              <span className="text-destructive">*</span>
            </div>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              aria-label="Password"
              placeholder="••••••••"
              {...signupForm.register("password")}
              className="w-full h-10 border border-border rounded-lg bg-card px-3 text-sm text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50"
            />
            {signupForm.formState.errors.password && (
              <p className="text-destructive text-xs mt-1">
                {signupForm.formState.errors.password.message}
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={pending}
            className="w-full button button-primary"
          >
            {pending ? "Creating account…" : "Create account"}
          </button>
          <Divider text="Or continue with" />
          <SocialButton
            onClick={handleGoogle}
            disabled={pending}
            label="Continue with Google"
            icon={<GoogleIcon />}
          />
        </form>
      )}
      <AuthModeToggle mode={mode} setMode={setMode} />
    </AuthLayout>
  );
}
