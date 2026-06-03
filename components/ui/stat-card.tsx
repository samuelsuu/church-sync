"use client";

import * as React from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Area, AreaChart, Bar, BarChart } from "recharts";
import { ResponsiveChart } from "@/components/ui/responsive-chart";
import { cn, formatCompact } from "@/lib/utils";

type Accent = "primary" | "accent" | "info" | "success" | "rose" | "amber";

interface StatCardProps {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  delta?: number;
  trend?: { v: number }[];
  trendType?: "area" | "bar";
  accent?: Accent;
  hint?: string;
  className?: string;
}

const accents: Record<Accent, { halo: string; chip: string; stroke: string }> = {
  primary: {
    halo: "from-violet-500 via-indigo-500 to-fuchsia-500",
    chip: "bg-gradient-to-br from-violet-500 to-indigo-500 text-white",
    stroke: "var(--color-primary)",
  },
  accent: {
    halo: "from-amber-400 via-orange-500 to-rose-500",
    chip: "bg-gradient-to-br from-amber-400 to-orange-500 text-white",
    stroke: "var(--color-accent)",
  },
  info: {
    halo: "from-sky-400 via-cyan-500 to-blue-500",
    chip: "bg-gradient-to-br from-sky-400 to-cyan-500 text-white",
    stroke: "var(--color-info)",
  },
  success: {
    halo: "from-emerald-400 via-teal-500 to-cyan-500",
    chip: "bg-gradient-to-br from-emerald-400 to-teal-500 text-white",
    stroke: "var(--color-success)",
  },
  rose: {
    halo: "from-rose-400 via-pink-500 to-fuchsia-500",
    chip: "bg-gradient-to-br from-rose-400 to-pink-500 text-white",
    stroke: "var(--color-chart-5)",
  },
  amber: {
    halo: "from-yellow-400 via-amber-500 to-orange-500",
    chip: "bg-gradient-to-br from-yellow-400 to-amber-500 text-white",
    stroke: "var(--color-accent)",
  },
};

export function StatCard({
  label,
  value,
  icon: Icon,
  delta,
  trend,
  trendType = "area",
  accent = "primary",
  hint,
  className,
}: StatCardProps) {
  const positive = (delta ?? 0) >= 0;
  const gradientId = React.useId().replace(/:/g, "");
  const tone = accents[accent];

  return (
    <div
      className={cn(
        "group relative overflow-hidden rounded-2xl border border-border bg-surface p-5 shadow-soft transition-all hover:-translate-y-1 hover:shadow-elevated hover:border-primary/40",
        className,
      )}
    >
      <div
        className={cn(
          "pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-gradient-to-br blur-2xl opacity-60 transition-all duration-500 group-hover:opacity-90 group-hover:scale-110",
          tone.halo,
        )}
      />
      <div
        className="pointer-events-none absolute inset-x-0 -bottom-px h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgb(var(--primary) / 0.4), transparent)",
        }}
      />
      <div className="relative flex items-center justify-between">
        <div
          className={cn(
            "flex h-10 w-10 items-center justify-center rounded-xl shadow-soft ring-1 ring-white/20",
            tone.chip,
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
        {typeof delta === "number" && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11px] font-semibold",
              positive
                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                : "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
            )}
          >
            {positive ? (
              <ArrowUpRight className="h-3 w-3" />
            ) : (
              <ArrowDownRight className="h-3 w-3" />
            )}
            {positive ? "+" : ""}
            {delta.toFixed(1)}%
          </span>
        )}
      </div>
      <div className="relative mt-4">
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
        <p className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
          {value}
        </p>
        {hint && (
          <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
        )}
      </div>
      {trend && trend.length > 1 && (
        <div className="relative -mx-1 mt-3 h-12">
          <ResponsiveChart>
            {trendType === "area" ? (
              <AreaChart data={trend} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={tone.stroke} stopOpacity={0.55} />
                    <stop offset="100%" stopColor={tone.stroke} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="v"
                  stroke={tone.stroke}
                  strokeWidth={2.2}
                  fill={`url(#${gradientId})`}
                  isAnimationActive={false}
                />
              </AreaChart>
            ) : (
              <BarChart data={trend} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
                <Bar
                  dataKey="v"
                  fill={tone.stroke}
                  radius={[3, 3, 0, 0]}
                  isAnimationActive={false}
                />
              </BarChart>
            )}
          </ResponsiveChart>
        </div>
      )}
    </div>
  );
}

export function MiniStat({
  label,
  value,
  delta,
}: {
  label: string;
  value: string | number;
  delta?: number;
}) {
  const positive = (delta ?? 0) >= 0;
  return (
    <div className="group relative overflow-hidden rounded-xl border border-border bg-surface px-4 py-3 transition-all hover:-translate-y-0.5 hover:shadow-soft">
      <span className="pointer-events-none absolute -right-8 -top-8 h-16 w-16 rounded-full bg-gradient-to-br from-primary/20 to-chart-4/20 opacity-0 blur-2xl transition-opacity group-hover:opacity-100" />
      <div className="relative flex items-center justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            {label}
          </p>
          <p className="mt-0.5 text-sm font-semibold text-foreground">
            {typeof value === "number" ? formatCompact(value) : value}
          </p>
        </div>
        {typeof delta === "number" && (
          <span
            className={cn(
              "text-xs font-semibold",
              positive ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400",
            )}
          >
            {positive ? "+" : ""}
            {delta.toFixed(1)}%
          </span>
        )}
      </div>
    </div>
  );
}
