"use client";

import { useEffect, useState } from "react";
import { AuthProvider, useAuth } from "@/components/auth/auth-context";
import FinanceApp from "@/components/moneyflow/finance-app";
import AuthPage from "@/components/auth/auth-page";
import { initialFinanceState, localDateISO } from "@/lib/finance-data";
import { Loader2 } from "lucide-react";

function LoadingScreen({ label }: { label: string }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-3">
        <Loader2 size={28} className="text-primary animate-spin" />
        <p className="text-sm text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

function AppShell() {
  const { user, isLoading } = useAuth();
  // Resolved after mount so the local calendar date is used (never UTC) and
  // the server-rendered shell stays deterministic.
  const [asOfDate, setAsOfDate] = useState<string | null>(null);

  useEffect(() => {
    setAsOfDate(localDateISO());
  }, []);

  if (isLoading || (user && !asOfDate)) {
    return <LoadingScreen label="Loading session…" />;
  }

  if (!user) {
    return <AuthPage />;
  }

  const initialState = {
    ...initialFinanceState,
    profile: {
      ...initialFinanceState.profile,
      name: user.name,
      email: user.email,
    },
  };

  return (
    <FinanceApp
      key={user.id}
      userId={user.id}
      initialState={initialState}
      asOfDate={asOfDate as string}
    />
  );
}

export default function Page() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
