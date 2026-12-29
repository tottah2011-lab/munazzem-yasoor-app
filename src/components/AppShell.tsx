import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, Home, Wallet, Heart, Moon, Sun, Settings, Target, Palette } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { monthLabel, useStore } from "@/lib/store";

const nav = [
  { to: "/", label: "الرئيسية", icon: Home, tone: "bg-primary/10 text-primary" },
  { to: "/expenses", label: "المصاريف", icon: Wallet, tone: "bg-info/10 text-info" },
  { to: "/goals", label: "أهداف 2027", icon: Target, tone: "bg-warning/15 text-warning" },
  { to: "/wellness", label: "عنايتي", icon: Heart, tone: "bg-success/10 text-success" },
  { to: "/learning", label: "التصميم", icon: Palette, tone: "bg-secondary text-secondary-foreground" },
] as const;

export function AppShell({
  title,
  subtitle,
  children,
  showMonth = true,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  showMonth?: boolean;
}) {
  const [signedIn, setSignedIn] = useState(false);
  const locationKey = useRouterState({ select: s => s.location.href });
  useEffect(() => { let live = true; supabase.auth.getUser().then(({ data }) => { if(live) setSignedIn(!!data.user); }); return () => { live = false; }; }, [locationKey]);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { theme, toggleTheme, currentMonth, goPrevMonth, goNextMonth } = useStore();

  return (
    <div dir="rtl" className="min-h-screen bg-background pb-28 text-foreground">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/90 px-5 py-4 backdrop-blur-xl">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold tracking-tight">{title}</h1>
            {subtitle && <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{subtitle}</p>}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <Link to={signedIn ? "/account" : "/auth"} className="rounded-xl border border-border/60 bg-card px-2 py-2 text-[10px] font-bold">{signedIn ? "حسابي" : "دخول"}</Link>
            <Link
              to="/settings"
              className="grid h-9 w-9 place-items-center rounded-xl border border-border/60 bg-card text-muted-foreground transition hover:text-foreground"
              aria-label="الإعدادات"
            >
              <Settings className="h-4 w-4" strokeWidth={1.8} />
            </Link>
            <button
              onClick={toggleTheme}
              className="grid h-9 w-9 place-items-center rounded-xl border border-border/60 bg-card text-muted-foreground transition hover:text-foreground"
              aria-label={theme === "dark" ? "الوضع الفاتح" : "الوضع الداكن"}
            >
              {theme === "dark" ? <Sun className="h-4 w-4" strokeWidth={1.8} /> : <Moon className="h-4 w-4" strokeWidth={1.8} />}
            </button>
          </div>
        </div>

        {showMonth && (
          <div className="mx-auto mt-3 flex max-w-xl items-center justify-between rounded-2xl border border-border/60 bg-card px-2 py-1.5">
            <button
              onClick={goPrevMonth}
              className="grid h-8 w-8 place-items-center rounded-xl text-muted-foreground transition hover:bg-muted hover:text-foreground"
              aria-label="الشهر السابق"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <p className="text-sm font-bold">{monthLabel(currentMonth)}</p>
            <button
              onClick={goNextMonth}
              className="grid h-8 w-8 place-items-center rounded-xl text-primary transition hover:bg-primary/10"
              aria-label="الشهر التالي"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-xl px-5 pt-5">{children}</main>

      <nav className="fixed bottom-3 left-1/2 z-40 w-[calc(100%-2rem)] max-w-md -translate-x-1/2" aria-label="التنقل الرئيسي">
        <div className="glass grid grid-cols-5 rounded-[24px] p-1.5 shadow-elegant">
          {nav.map(({ to, label, icon: Icon, tone }) => {
            const active = pathname === to || (to !== "/" && pathname.startsWith(to));
            return (
              <Link
                key={to}
                to={to}
                className={`flex flex-col items-center gap-1 rounded-2xl px-1 py-1.5 text-[10px] font-semibold transition ${
                  active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <span className={`grid h-8 w-8 place-items-center rounded-xl ${active ? "bg-primary text-primary-foreground" : tone}`}>
                  <Icon className="h-4 w-4" strokeWidth={1.8} />
                </span>
                <span className="whitespace-nowrap">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`glass rounded-[22px] p-4 ${className}`}>{children}</div>;
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-2.5 mt-5 flex items-center justify-between gap-3">
      <h2 className="text-sm font-bold">{children}</h2>
      {action}
    </div>
  );
}
