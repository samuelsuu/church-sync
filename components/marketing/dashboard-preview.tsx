"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowUpRight,
  CalendarDays,
  HandCoins,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import { ResponsiveChart } from "@/components/ui/responsive-chart";
import { DONATION_TRENDS, DONATION_TYPES, WEEKLY_SERVICES } from "@/lib/mock-data";

/**
 * A stylized, smaller-scale dashboard preview rendered inside the marketing hero.
 * Mirrors the look of the real /dashboard without being a literal screenshot.
 */
export function DashboardPreview() {
  return (
    <div className="relative">
      {/* glow halo */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-8 -z-10 rounded-[3rem] bg-gradient-to-br from-violet-500/30 via-fuchsia-500/15 to-amber-400/25 blur-3xl"
      />

      <div className="relative overflow-hidden rounded-3xl border border-border bg-surface/85 p-3 shadow-elevated backdrop-blur-xl">
        {/* fake window chrome */}
        <div className="flex items-center justify-between rounded-2xl border border-border bg-surface-muted/70 px-3 py-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </div>
          <span className="rounded-md bg-surface px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
            churchsync.io/dashboard
          </span>
          <span className="h-2.5 w-2.5 rounded-full bg-transparent" />
        </div>

        <div className="mt-3 grid grid-cols-12 gap-3">
          {/* Welcome strip */}
          <div className="col-span-12 rounded-2xl border border-border bg-gradient-to-br from-primary-soft/70 via-surface to-amber-400/10 p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">
                  Welcome back
                </p>
                <p className="truncate text-base font-semibold tracking-tight">
                  <span className="cs-gradient-text">Mount Olive</span>{" "}
                  is up 12.4% this quarter
                </p>
              </div>
              <span className="hidden shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 sm:inline-flex">
                <Sparkles className="h-3 w-3" />
                Sunday in 4 days
              </span>
            </div>
          </div>

          {/* KPI cards */}
          {[
            {
              label: "Members",
              value: "2,418",
              delta: "+12.4%",
              icon: Users,
              grad: "from-violet-500 to-fuchsia-500",
            },
            {
              label: "Giving",
              value: "$486k",
              delta: "+8.7%",
              icon: HandCoins,
              grad: "from-amber-400 to-orange-500",
            },
            {
              label: "Attendance",
              value: "1,485",
              delta: "+7.4%",
              icon: TrendingUp,
              grad: "from-cyan-400 to-sky-500",
            },
            {
              label: "Events",
              value: "14",
              delta: "+4.2%",
              icon: CalendarDays,
              grad: "from-rose-400 to-pink-500",
            },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.label}
                className="relative col-span-6 overflow-hidden rounded-2xl border border-border bg-surface p-3 shadow-soft md:col-span-3"
              >
                <div
                  className={`pointer-events-none absolute -right-6 -top-6 h-16 w-16 rounded-full bg-gradient-to-br ${s.grad} opacity-50 blur-2xl`}
                />
                <div className="relative flex items-center justify-between">
                  <div
                    className={`flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br ${s.grad} text-white shadow-soft`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                    {s.delta}
                  </span>
                </div>
                <p className="relative mt-2 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                  {s.label}
                </p>
                <p className="relative text-base font-semibold tracking-tight">
                  {s.value}
                </p>
              </div>
            );
          })}

          {/* Big donation chart */}
          <div className="col-span-12 rounded-2xl border border-border bg-surface p-3 shadow-soft md:col-span-8">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold tracking-tight">
                Donation trends
              </p>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                <ArrowUpRight className="h-3 w-3" />
                +8.7%
              </span>
            </div>
            <div className="mt-2 h-32">
              <ResponsiveChart>
                <AreaChart
                  data={DONATION_TRENDS}
                  margin={{ top: 4, right: 4, left: -24, bottom: -8 }}
                >
                  <defs>
                    <linearGradient id="mp-g1" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor="var(--color-primary)"
                        stopOpacity={0.55}
                      />
                      <stop
                        offset="100%"
                        stopColor="var(--color-primary)"
                        stopOpacity={0}
                      />
                    </linearGradient>
                    <linearGradient id="mp-g2" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="0%"
                        stopColor="var(--color-accent)"
                        stopOpacity={0.45}
                      />
                      <stop
                        offset="100%"
                        stopColor="var(--color-accent)"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 6"
                    vertical={false}
                    stroke="var(--color-border)"
                  />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 9 }}
                  />
                  <YAxis hide />
                  <Area
                    type="monotone"
                    dataKey="tithes"
                    stroke="var(--color-primary)"
                    strokeWidth={2}
                    fill="url(#mp-g1)"
                    isAnimationActive={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="offerings"
                    stroke="var(--color-accent)"
                    strokeWidth={2}
                    fill="url(#mp-g2)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveChart>
            </div>
          </div>

          {/* Pie */}
          <div className="col-span-12 rounded-2xl border border-border bg-surface p-3 shadow-soft md:col-span-4">
            <p className="text-xs font-semibold tracking-tight">
              By fund
            </p>
            <div className="mt-1 h-32">
              <ResponsiveChart>
                <PieChart>
                  <Pie
                    data={DONATION_TYPES}
                    dataKey="value"
                    innerRadius={32}
                    outerRadius={50}
                    paddingAngle={3}
                    strokeWidth={0}
                    isAnimationActive={false}
                  >
                    {DONATION_TYPES.map((d) => (
                      <Cell key={d.name} fill={d.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveChart>
            </div>
          </div>

          {/* Weekly bars */}
          <div className="col-span-12 rounded-2xl border border-border bg-surface p-3 shadow-soft">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold tracking-tight">
                Weekly attendance
              </p>
              <span className="text-[10px] text-muted-foreground">
                Mon · Sun
              </span>
            </div>
            <div className="mt-1 h-20">
              <ResponsiveChart>
                <BarChart
                  data={WEEKLY_SERVICES}
                  margin={{ top: 4, right: 4, left: -28, bottom: -10 }}
                >
                  <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 9 }}
                  />
                  <YAxis hide />
                  <Bar
                    dataKey="attendance"
                    radius={[4, 4, 0, 0]}
                    isAnimationActive={false}
                  >
                    {WEEKLY_SERVICES.map((d, i) => (
                      <Cell
                        key={i}
                        fill={
                          d.day === "Sun"
                            ? "var(--color-primary)"
                            : "var(--color-primary-soft)"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveChart>
            </div>
          </div>
        </div>
      </div>

      {/* Floating accent chips */}
      <div className="pointer-events-none absolute -left-6 top-1/3 hidden rounded-2xl border border-border bg-surface px-3 py-2 shadow-soft backdrop-blur cs-float md:flex">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-teal-500 text-white">
            <HandCoins className="h-3.5 w-3.5" />
          </span>
          <div className="leading-tight">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              New gift
            </p>
            <p className="text-xs font-semibold">$250.00 · Tithe</p>
          </div>
        </div>
      </div>

      <div
        className="pointer-events-none absolute -right-4 bottom-1/4 hidden rounded-2xl border border-border bg-surface px-3 py-2 shadow-soft backdrop-blur cs-float md:flex"
        style={{ animationDelay: "1.2s" }}
      >
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white">
            <Users className="h-3.5 w-3.5" />
          </span>
          <div className="leading-tight">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              New member
            </p>
            <p className="text-xs font-semibold">Priscilla joined</p>
          </div>
        </div>
      </div>
    </div>
  );
}
