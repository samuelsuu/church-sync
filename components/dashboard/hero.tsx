"use client";

import {
  ArrowUpRight,
  CalendarPlus,
  HandCoins,
  Sparkles,
  TrendingUp,
  UserPlus,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function DashboardHero() {
  return (
    <section className="cs-aurora relative overflow-hidden rounded-3xl border border-border bg-surface/80 backdrop-blur-xl shadow-soft">
      <div className="absolute inset-0 cs-grid-bg opacity-40" />
      <div className="relative grid gap-8 px-6 py-9 sm:px-10 sm:py-12 lg:grid-cols-[1.4fr_1fr] lg:items-center">
        <div className="cs-fade-up">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-surface/85 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary shadow-soft backdrop-blur">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
            </span>
            Sunday in 4 days
          </span>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-foreground sm:text-[2.5rem] sm:leading-tight">
            Welcome back,{" "}
            <span className="cs-gradient-text">Pastor Eli.</span>
          </h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground sm:text-[15px]">
            Mount Olive grew by{" "}
            <span className="font-semibold text-foreground">+184 members</span>{" "}
            this quarter, and last Sunday&apos;s giving was the highest in 14 weeks.
            Here&apos;s the pulse of your ministry.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Link href="/members">
              <Button
                variant="primary"
                size="lg"
                className="rounded-2xl shadow-[0_10px_30px_-10px_rgb(124_92_255_/_0.55)]"
              >
                <UserPlus className="h-4 w-4" />
                Add member
              </Button>
            </Link>
            <Link href="/donations">
              <Button
                variant="accent"
                size="lg"
                className="rounded-2xl shadow-[0_10px_30px_-10px_rgb(234_179_8_/_0.6)]"
              >
                <HandCoins className="h-4 w-4" />
                Record donation
              </Button>
            </Link>
            <Link href="/events">
              <Button variant="outline" size="lg" className="rounded-2xl">
                <CalendarPlus className="h-4 w-4" />
                Create event
              </Button>
            </Link>
          </div>
        </div>

        <div className="relative cs-fade-up" style={{ animationDelay: "120ms" }}>
          <div className="cs-ring-gradient relative rounded-3xl border border-border bg-surface/90 p-5 shadow-elevated backdrop-blur">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                Church growth
              </p>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                <TrendingUp className="h-3 w-3" />
                +12.4%
              </span>
            </div>
            <p className="mt-2 text-3xl font-semibold tracking-tight">
              <span className="cs-gradient-text">2,418</span>{" "}
              <span className="text-base text-muted-foreground">members</span>
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2.5">
              {[
                {
                  label: "First time",
                  value: "184",
                  delta: "+22%",
                  grad: "from-sky-500 to-cyan-400",
                },
                {
                  label: "Baptized",
                  value: "46",
                  delta: "+8%",
                  grad: "from-violet-500 to-fuchsia-500",
                },
                {
                  label: "Servants",
                  value: "612",
                  delta: "+5%",
                  grad: "from-amber-500 to-orange-500",
                },
              ].map((s) => (
                <div
                  key={s.label}
                  className="relative overflow-hidden rounded-xl border border-border bg-background/70 p-3 cs-card-hover"
                >
                  <div
                    className={`pointer-events-none absolute -right-6 -top-6 h-14 w-14 rounded-full bg-gradient-to-br ${s.grad} opacity-30 blur-xl`}
                  />
                  <p className="relative text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {s.label}
                  </p>
                  <p className="relative mt-1 text-base font-semibold text-foreground">
                    {s.value}
                  </p>
                  <p className="relative inline-flex items-center gap-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                    <ArrowUpRight className="h-3 w-3" />
                    {s.delta}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-border/70 bg-background/60 px-3 py-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white">
                <Sparkles className="h-3.5 w-3.5" />
              </div>
              <p className="flex-1 text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">Tip:</span> Schedule
                this week&apos;s service prep in one tap.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
