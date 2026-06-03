"use client";

import { ArrowUpRight, Sparkles, Target, TrendingUp, Trophy } from "lucide-react";
import { ProgressRing } from "@/components/ui/progress-ring";
import { formatCurrency } from "@/lib/utils";

const raised = 486210;
const goal = 750000;
const pct = Math.round((raised / goal) * 100);

const breakdown = [
  {
    label: "Tithes",
    value: 285000,
    color: "from-violet-500 to-fuchsia-500",
    bar: "bg-gradient-to-r from-violet-500 to-fuchsia-500",
  },
  {
    label: "Offerings",
    value: 106000,
    color: "from-amber-400 to-orange-500",
    bar: "bg-gradient-to-r from-amber-400 to-orange-500",
  },
  {
    label: "Missions",
    value: 58000,
    color: "from-cyan-400 to-sky-500",
    bar: "bg-gradient-to-r from-cyan-400 to-sky-500",
  },
  {
    label: "Building",
    value: 37210,
    color: "from-emerald-400 to-teal-500",
    bar: "bg-gradient-to-r from-emerald-400 to-teal-500",
  },
];

export function GivingGoalCard() {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-border bg-surface shadow-soft">
      <div className="pointer-events-none absolute inset-0 opacity-70">
        <div className="absolute -top-20 left-1/3 h-56 w-56 rounded-full bg-gradient-to-br from-violet-500/30 to-fuchsia-500/20 blur-3xl" />
        <div className="absolute -bottom-16 right-10 h-44 w-44 rounded-full bg-gradient-to-br from-amber-400/30 to-orange-500/20 blur-3xl" />
      </div>
      <div className="relative grid gap-6 p-6 sm:p-8 lg:grid-cols-[auto_1fr_auto] lg:items-center">
        <div className="flex flex-col items-center gap-3 lg:items-start">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
            <Target className="h-3 w-3" />
            Annual goal
          </span>
          <ProgressRing
            value={pct}
            size={148}
            strokeWidth={14}
            gradientFrom="rgb(124 92 255)"
            gradientTo="rgb(234 179 8)"
          >
            <div className="text-center">
              <p className="text-2xl font-semibold tracking-tight text-foreground">
                {pct}%
              </p>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                of goal
              </p>
            </div>
          </ProgressRing>
        </div>

        <div className="space-y-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Generosity that builds Kingdom
            </p>
            <h3 className="mt-1 text-2xl font-semibold tracking-tight sm:text-[26px]">
              <span className="cs-gradient-text">
                {formatCurrency(raised)}
              </span>{" "}
              <span className="text-base text-muted-foreground">
                raised of {formatCurrency(goal)}
              </span>
            </h3>
            <p className="mt-1 inline-flex items-center gap-1.5 text-sm">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                <ArrowUpRight className="h-3 w-3" />
                +18.2%
              </span>
              <span className="text-muted-foreground">
                ahead of this time last year
              </span>
            </p>
          </div>

          <div className="space-y-2">
            {breakdown.map((b) => {
              const bPct = Math.round((b.value / goal) * 100);
              return (
                <div key={b.label}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-foreground">
                      {b.label}
                    </span>
                    <span className="text-muted-foreground">
                      {formatCurrency(b.value)} · {bPct}%
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-muted">
                    <div
                      className={`h-full rounded-full ${b.bar}`}
                      style={{ width: `${bPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-background/60 p-4 backdrop-blur lg:max-w-[220px]">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 shadow-soft">
              <Trophy className="h-4.5 w-4.5 text-white" />
            </div>
            <p className="text-sm font-semibold leading-tight">
              On track for{" "}
              <span className="cs-gradient-text">2026 goal</span>
            </p>
          </div>
          <ul className="space-y-1.5 text-xs text-muted-foreground">
            <li className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3 w-3 text-primary" />
              642 recurring donors
            </li>
            <li className="inline-flex items-center gap-1.5">
              <TrendingUp className="h-3 w-3 text-emerald-500" />
              $184 avg. gift size
            </li>
          </ul>
          <button className="group inline-flex items-center justify-center gap-1.5 rounded-lg bg-foreground px-3 py-1.5 text-xs font-semibold text-background transition-all hover:scale-[1.02]">
            View report
            <ArrowUpRight className="h-3 w-3 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
