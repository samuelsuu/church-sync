"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ATTENDANCE_TRENDS,
  DONATION_TRENDS,
  DONATION_TYPES,
  MEMBER_GROWTH,
  WEEKLY_SERVICES,
} from "@/lib/mock-data";
import { ChartCard, ChartLegend, ChartTooltip } from "@/components/ui/chart";
import { ResponsiveChart } from "@/components/ui/responsive-chart";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatCompact, formatCurrency } from "@/lib/utils";

const C = {
  primary: "var(--color-primary)",
  accent: "var(--color-accent)",
  info: "var(--color-info)",
  c3: "var(--color-chart-3)",
  c4: "var(--color-chart-4)",
  c5: "var(--color-chart-5)",
  border: "var(--color-border)",
  muted: "var(--color-muted-foreground)",
};

export function DonationsTrendChart() {
  return (
    <ChartCard
      title="Donation trends"
      description="Tithes, offerings, and missions giving"
      actions={
        <Tabs defaultValue="12m">
          <TabsList>
            <TabsTrigger value="3m">3M</TabsTrigger>
            <TabsTrigger value="6m">6M</TabsTrigger>
            <TabsTrigger value="12m">12M</TabsTrigger>
            <TabsTrigger value="all">All</TabsTrigger>
          </TabsList>
        </Tabs>
      }
      legend={
        <ChartLegend
          items={[
            { label: "Tithes", color: C.primary },
            { label: "Offerings", color: C.accent },
            { label: "Missions", color: C.info },
          ]}
        />
      }
    >
      <div className="h-72 w-full">
        <ResponsiveChart>
          <AreaChart data={DONATION_TRENDS} margin={{ top: 12, right: 16, left: 4, bottom: 0 }}>
            <defs>
              <linearGradient id="g-tithe" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={C.primary} stopOpacity={0.35} />
                <stop offset="100%" stopColor={C.primary} stopOpacity={0} />
              </linearGradient>
              <linearGradient id="g-off" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={C.accent} stopOpacity={0.35} />
                <stop offset="100%" stopColor={C.accent} stopOpacity={0} />
              </linearGradient>
              <linearGradient id="g-mis" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={C.info} stopOpacity={0.3} />
                <stop offset="100%" stopColor={C.info} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 6" vertical={false} stroke={C.border} />
            <XAxis dataKey="month" axisLine={false} tickLine={false} dy={6} />
            <YAxis
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) => `$${formatCompact(v)}`}
              width={56}
            />
            <Tooltip content={<ChartTooltip valueFormatter={(v) => formatCurrency(v)} />} />
            <Area
              type="monotone"
              dataKey="tithes"
              name="Tithes"
              stroke={C.primary}
              strokeWidth={2.2}
              fill="url(#g-tithe)"
            />
            <Area
              type="monotone"
              dataKey="offerings"
              name="Offerings"
              stroke={C.accent}
              strokeWidth={2.2}
              fill="url(#g-off)"
            />
            <Area
              type="monotone"
              dataKey="missions"
              name="Missions"
              stroke={C.info}
              strokeWidth={2.2}
              fill="url(#g-mis)"
            />
          </AreaChart>
        </ResponsiveChart>
      </div>
    </ChartCard>
  );
}

export function AttendanceChart() {
  return (
    <ChartCard
      title="Attendance analytics"
      description="In-person vs online presence across services"
      legend={
        <ChartLegend
          items={[
            { label: "In-person", color: C.primary },
            { label: "Online", color: C.c4 },
          ]}
        />
      }
    >
      <div className="h-72 w-full">
        <ResponsiveChart>
          <BarChart data={ATTENDANCE_TRENDS} margin={{ top: 12, right: 16, left: 4, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 6" vertical={false} stroke={C.border} />
            <XAxis dataKey="month" axisLine={false} tickLine={false} dy={6} />
            <YAxis axisLine={false} tickLine={false} width={48} />
            <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--color-surface-muted)" }} />
            <Bar
              dataKey="inPerson"
              name="In-person"
              stackId="a"
              fill={C.primary}
              radius={[6, 6, 0, 0]}
              maxBarSize={32}
            />
            <Bar
              dataKey="online"
              name="Online"
              stackId="a"
              fill={C.c4}
              radius={[6, 6, 0, 0]}
              maxBarSize={32}
            />
          </BarChart>
        </ResponsiveChart>
      </div>
    </ChartCard>
  );
}

export function MemberGrowthChart() {
  return (
    <ChartCard
      title="Member growth"
      description="Cumulative membership · new members per month"
      legend={
        <ChartLegend
          items={[
            { label: "Total members", color: C.primary },
            { label: "New members", color: C.accent },
          ]}
        />
      }
    >
      <div className="h-72 w-full">
        <ResponsiveChart>
          <LineChart data={MEMBER_GROWTH} margin={{ top: 12, right: 16, left: 4, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 6" vertical={false} stroke={C.border} />
            <XAxis dataKey="month" axisLine={false} tickLine={false} dy={6} />
            <YAxis yAxisId="left" axisLine={false} tickLine={false} width={48} />
            <YAxis
              yAxisId="right"
              orientation="right"
              axisLine={false}
              tickLine={false}
              width={36}
            />
            <Tooltip content={<ChartTooltip />} />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="members"
              name="Total members"
              stroke={C.primary}
              strokeWidth={2.4}
              dot={{ r: 3, fill: C.primary, strokeWidth: 0 }}
              activeDot={{ r: 5 }}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="newMembers"
              name="New members"
              stroke={C.accent}
              strokeWidth={2.2}
              strokeDasharray="4 4"
              dot={{ r: 3, fill: C.accent, strokeWidth: 0 }}
            />
          </LineChart>
        </ResponsiveChart>
      </div>
    </ChartCard>
  );
}

export function DonationTypeChart() {
  return (
    <ChartCard
      title="Giving breakdown"
      description="By fund category"
    >
      <div className="grid items-center gap-2 sm:grid-cols-[1fr_1fr]">
        <div className="h-56">
          <ResponsiveChart>
            <PieChart>
              <Pie
                data={DONATION_TYPES}
                dataKey="value"
                innerRadius={55}
                outerRadius={80}
                paddingAngle={3}
                strokeWidth={0}
              >
                {DONATION_TYPES.map((d) => (
                  <Cell key={d.name} fill={d.color} />
                ))}
              </Pie>
              <Tooltip content={<ChartTooltip valueFormatter={(v) => `${v}%`} />} />
            </PieChart>
          </ResponsiveChart>
        </div>
        <ul className="space-y-2.5 px-2">
          {DONATION_TYPES.map((d) => (
            <li key={d.name} className="flex items-center gap-3">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ background: d.color }}
              />
              <span className="flex-1 text-sm text-muted-foreground">
                {d.name}
              </span>
              <span className="text-sm font-semibold text-foreground">
                {d.value}%
              </span>
            </li>
          ))}
        </ul>
      </div>
    </ChartCard>
  );
}

export function WeeklyAttendanceChart() {
  return (
    <ChartCard title="This week" description="Daily attendance">
      <div className="h-56 w-full">
        <ResponsiveChart>
          <BarChart data={WEEKLY_SERVICES} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 6" vertical={false} stroke={C.border} />
            <XAxis dataKey="day" axisLine={false} tickLine={false} dy={4} />
            <YAxis axisLine={false} tickLine={false} hide />
            <Tooltip content={<ChartTooltip />} cursor={{ fill: "var(--color-surface-muted)" }} />
            <Bar dataKey="attendance" radius={[6, 6, 0, 0]} maxBarSize={26}>
              {WEEKLY_SERVICES.map((d, i) => (
                <Cell
                  key={i}
                  fill={d.day === "Sun" ? C.primary : "var(--color-primary-soft)"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveChart>
      </div>
    </ChartCard>
  );
}
