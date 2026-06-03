"use client";

import * as React from "react";
import {
  BellRing,
  CalendarDays,
  CheckCheck,
  CircleAlert,
  HandCoins,
  Settings,
  Users,
  Wrench,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/ui/section";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { NOTIFICATIONS } from "@/lib/mock-data";
import { cn, relativeTime } from "@/lib/utils";

const icons: Record<string, React.ComponentType<{ className?: string }>> = {
  Donations: HandCoins,
  Members: Users,
  Events: CalendarDays,
  Reports: CircleAlert,
  System: Wrench,
  Finance: HandCoins,
};

const accents: Record<string, string> = {
  Donations: "bg-success-soft text-success",
  Members: "bg-primary-soft text-primary",
  Events: "bg-accent-soft text-accent-foreground dark:text-accent",
  Reports: "bg-info-soft text-info",
  System: "bg-surface-muted text-muted-foreground",
  Finance: "bg-warning-soft text-warning",
};

export default function NotificationsPage() {
  const [filter, setFilter] = React.useState("all");
  const filtered = NOTIFICATIONS.filter((n) => {
    if (filter === "unread") return !n.read;
    if (filter === "system") return n.category === "System";
    return true;
  });
  const unreadCount = NOTIFICATIONS.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Inbox"
        title="Notifications"
        description="Every signal that matters — donations, members, events, and system alerts in one stream."
        actions={
          <>
            <Button variant="outline">
              <CheckCheck className="h-4 w-4" />
              Mark all read
            </Button>
            <Button variant="outline">
              <Settings className="h-4 w-4" />
              Preferences
            </Button>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
        <aside className="rounded-2xl border border-border bg-surface p-3 shadow-soft">
          <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Filter
          </p>
          {[
            { value: "all", label: "All", count: NOTIFICATIONS.length, icon: BellRing },
            { value: "unread", label: "Unread", count: unreadCount, icon: CircleAlert },
            { value: "system", label: "System", count: 1, icon: Wrench },
          ].map((f) => {
            const Icon = f.icon;
            const active = filter === f.value;
            return (
              <button
                key={f.value}
                onClick={() => setFilter(f.value)}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary-soft text-primary"
                    : "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="flex-1 text-left">{f.label}</span>
                <Badge variant={active ? "primary" : "default"}>{f.count}</Badge>
              </button>
            );
          })}

          <div className="mt-4 border-t border-border pt-3">
            <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Categories
            </p>
            {Object.keys(accents).map((cat) => {
              const Icon = icons[cat];
              return (
                <div
                  key={cat}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-muted-foreground"
                >
                  <div
                    className={cn(
                      "flex h-6 w-6 items-center justify-center rounded-lg",
                      accents[cat],
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <span className="flex-1">{cat}</span>
                  <span className="text-xs">
                    {NOTIFICATIONS.filter((n) => n.category === cat).length}
                  </span>
                </div>
              );
            })}
          </div>
        </aside>

        <div className="rounded-2xl border border-border bg-surface shadow-soft">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <p className="text-sm font-semibold">
              {filtered.length} notifications
            </p>
            <Tabs defaultValue="latest">
              <TabsList>
                <TabsTrigger value="latest">Latest</TabsTrigger>
                <TabsTrigger value="oldest">Oldest</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          <ul className="divide-y divide-border">
            {filtered.map((n) => {
              const Icon = icons[n.category] ?? BellRing;
              return (
                <li
                  key={n.id}
                  className={cn(
                    "flex items-start gap-3 px-5 py-4 transition-colors hover:bg-surface-muted/60",
                    !n.read && "bg-primary-soft/30",
                  )}
                >
                  <div
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                      accents[n.category],
                    )}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium text-foreground">
                        {n.title}
                      </p>
                      {!n.read && (
                        <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {n.category} · {relativeTime(n.at)}
                    </p>
                  </div>
                  <Button variant="ghost" size="sm">
                    View
                  </Button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
