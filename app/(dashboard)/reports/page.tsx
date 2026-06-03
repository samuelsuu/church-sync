import {
  ArrowUpRight,
  BarChart3,
  Download,
  HandCoins,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

/**
 * Reports — visible to ADMIN, SUPER_ADMIN, PASTOR, and ACCOUNTANT roles
 * (gated by the `reports:view` permission). MEMBER accounts that visit this
 * URL directly are stopped by `RoutePermissionGuard`.
 */

const SUMMARY = [
  {
    label: "Total giving · YTD",
    value: "$1.42M",
    delta: "+12.4%",
    icon: HandCoins,
    tint: "from-amber-500 to-orange-500",
  },
  {
    label: "Avg. weekly attendance",
    value: "2,184",
    delta: "+7.4%",
    icon: Users,
    tint: "from-sky-500 to-cyan-500",
  },
  {
    label: "New members · 90 days",
    value: "318",
    delta: "+4.1%",
    icon: TrendingUp,
    tint: "from-emerald-500 to-teal-500",
  },
  {
    label: "Pledge fulfillment",
    value: "86%",
    delta: "+2.8%",
    icon: BarChart3,
    tint: "from-violet-500 to-indigo-500",
  },
];

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Reports</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Giving, attendance, and growth insights across your workspace.
          </p>
        </div>
        <button
          type="button"
          className="inline-flex h-9 items-center justify-center gap-2 self-start rounded-xl border border-border bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
        >
          <Download className="h-4 w-4" />
          Export
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {SUMMARY.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.label} interactive>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br ${item.tint} text-white shadow-soft`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-semibold text-success">
                    <ArrowUpRight className="h-3 w-3" />
                    {item.delta}
                  </span>
                </div>
                <div>
                  <p className="text-2xl font-semibold tracking-tight">
                    {item.value}
                  </p>
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Custom reports</CardTitle>
          <CardDescription>
            Build, save, and schedule the reports your team relies on.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <EmptyState
            icon={BarChart3}
            title="No custom reports yet"
            description="Create your first report to slice giving and attendance data by campus, fund, or ministry."
            action={
              <button
                type="button"
                className="inline-flex h-9 items-center justify-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-soft transition-all hover:brightness-110"
              >
                New report
              </button>
            }
          />
        </CardContent>
      </Card>
    </div>
  );
}
