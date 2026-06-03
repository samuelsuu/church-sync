"use client";

/**
 * AttendanceAnalytics — the headline figures and charts for the Attendance
 * page, fed by `GET /api/attendance/analytics`. Presentational: the page owns
 * the data hook and the date-range state.
 */

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  CalendarCheck,
  Clock,
  Sparkles,
  UserCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChartCard, ChartLegend, ChartTooltip } from "@/components/ui/chart";
import { ResponsiveChart } from "@/components/ui/responsive-chart";
import { EmptyState } from "@/components/ui/section";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "@/components/ui/stat-card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { statusLabel } from "./attendance-status";
import type { AttendanceAnalytics as Analytics } from "@/types/attendance";

export const RANGE_OPTIONS = [
  { key: "30", label: "30 days" },
  { key: "90", label: "90 days" },
  { key: "365", label: "12 months" },
] as const;

const STATUS_COLOR: Record<string, string> = {
  PRESENT: "var(--color-success)",
  LATE: "var(--color-warning)",
  ABSENT: "var(--color-danger)",
  FIRST_TIMER: "var(--color-info)",
};

function shortDate(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(d);
}

interface AttendanceAnalyticsProps {
  data: Analytics | null;
  isLoading: boolean;
  error: string | null;
  rangeKey: string;
  onRangeChange: (key: string) => void;
  onRetry: () => void;
}

export function AttendanceAnalytics({
  data,
  isLoading,
  error,
  rangeKey,
  onRangeChange,
  onRetry,
}: AttendanceAnalyticsProps) {
  /* ---- loading --------------------------------------------------------- */
  if (isLoading && !data) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-72 rounded-2xl lg:col-span-2" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      </div>
    );
  }

  /* ---- error ----------------------------------------------------------- */
  if (error && !data) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="Couldn't load attendance analytics"
        description={error}
        action={
          <Button variant="primary" size="sm" onClick={onRetry}>
            Try again
          </Button>
        }
      />
    );
  }

  if (!data) return null;

  const { totals, byStatus, services } = data;

  // Per-service stats double as the trend series — show the most recent run.
  const trend = services.slice(-14).map((s) => ({
    name: shortDate(s.serviceDate),
    title: s.title,
    present: s.present,
    late: s.late,
    absent: s.absent,
  }));

  const sparkTotal = services.map((s) => ({ v: s.total }));
  const sparkPresent = services.map((s) => ({ v: s.present }));
  const sparkLate = services.map((s) => ({ v: s.late }));
  const sparkFirst = services.map((s) => ({ v: s.firstTimers }));

  const statusData = Object.entries(byStatus)
    .filter(([, value]) => value > 0)
    .map(([key, value]) => ({
      name: statusLabel(key),
      value,
      color: STATUS_COLOR[key] ?? "var(--color-chart-1)",
    }));

  return (
    <div className="space-y-4">
      {/* Range selector */}
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Attendance analytics
        </p>
        <Tabs value={rangeKey} onValueChange={onRangeChange}>
          <TabsList>
            {RANGE_OPTIONS.map((r) => (
              <TabsTrigger key={r.key} value={r.key}>
                {r.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total check-ins"
          value={totals.totalRecords.toLocaleString()}
          icon={UserCheck}
          trend={sparkTotal}
          accent="primary"
          hint={`${totals.services} service${totals.services === 1 ? "" : "s"} in range`}
        />
        <StatCard
          label="Present"
          value={totals.present.toLocaleString()}
          icon={CalendarCheck}
          trend={sparkPresent}
          accent="success"
        />
        <StatCard
          label="Late arrivals"
          value={totals.late.toLocaleString()}
          icon={Clock}
          trend={sparkLate}
          trendType="bar"
          accent="amber"
        />
        <StatCard
          label="First-timers"
          value={totals.firstTimers.toLocaleString()}
          icon={Sparkles}
          trend={sparkFirst}
          accent="info"
          hint="New guests welcomed"
        />
      </div>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard
          title="Attendance by service"
          description="Present, late, and absent across recent services"
          className="lg:col-span-2"
          legend={
            <ChartLegend
              items={[
                { label: "Present", color: "var(--color-success)" },
                { label: "Late", color: "var(--color-warning)" },
                { label: "Absent", color: "var(--color-danger)" },
              ]}
            />
          }
        >
          <div className="h-72 w-full">
            {trend.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No services recorded in this range.
              </div>
            ) : (
              <ResponsiveChart>
                <BarChart
                  data={trend}
                  margin={{ top: 12, right: 16, left: 4, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 6"
                    vertical={false}
                    stroke="var(--color-border)"
                  />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} dy={6} />
                  <YAxis axisLine={false} tickLine={false} width={40} />
                  <Tooltip
                    content={<ChartTooltip />}
                    cursor={{ fill: "var(--color-surface-muted)" }}
                  />
                  <Bar
                    dataKey="present"
                    name="Present"
                    stackId="a"
                    fill="var(--color-success)"
                    radius={[0, 0, 0, 0]}
                    maxBarSize={34}
                  />
                  <Bar
                    dataKey="late"
                    name="Late"
                    stackId="a"
                    fill="var(--color-warning)"
                    maxBarSize={34}
                  />
                  <Bar
                    dataKey="absent"
                    name="Absent"
                    stackId="a"
                    fill="var(--color-danger)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={34}
                  />
                </BarChart>
              </ResponsiveChart>
            )}
          </div>
        </ChartCard>

        <ChartCard
          title="Status breakdown"
          description="Across the selected range"
        >
          <div className="h-72">
            {statusData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                No attendance recorded yet.
              </div>
            ) : (
              <div className="flex h-full flex-col">
                <div className="h-44">
                  <ResponsiveChart>
                    <PieChart>
                      <Pie
                        data={statusData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={48}
                        outerRadius={72}
                        paddingAngle={3}
                        strokeWidth={0}
                      >
                        {statusData.map((d) => (
                          <Cell key={d.name} fill={d.color} />
                        ))}
                      </Pie>
                      <Tooltip content={<ChartTooltip />} />
                    </PieChart>
                  </ResponsiveChart>
                </div>
                <ul className="mt-2 space-y-1.5 px-2">
                  {statusData.map((d) => (
                    <li key={d.name} className="flex items-center gap-2.5">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ background: d.color }}
                      />
                      <span className="flex-1 text-sm text-muted-foreground">
                        {d.name}
                      </span>
                      <span className="text-sm font-semibold text-foreground">
                        {d.value.toLocaleString()}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </ChartCard>
      </div>
    </div>
  );
}
