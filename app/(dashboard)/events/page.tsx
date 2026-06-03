"use client";

import * as React from "react";
import {
  CalendarDays,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Mic2,
  Users,
} from "lucide-react";
import { AvatarGroup } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section";
import { StatCard } from "@/components/ui/stat-card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EVENTS } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const typeAccent: Record<string, string> = {
  Service: "from-primary/25 to-primary/0 text-primary",
  Youth: "from-chart-4/25 to-chart-4/0 text-chart-4",
  Retreat: "from-accent/25 to-accent/0 text-accent-foreground dark:text-accent",
  Outreach: "from-success/25 to-success/0 text-success",
  Workshop: "from-info/25 to-info/0 text-info",
  Prayer: "from-chart-5/25 to-chart-5/0 text-chart-5",
};

function getMonth(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function MiniCalendar() {
  const today = new Date();
  const [cursor, setCursor] = React.useState(getMonth(today));
  const firstWeekday = cursor.getDay();
  const daysInMonth = new Date(
    cursor.getFullYear(),
    cursor.getMonth() + 1,
    0,
  ).getDate();
  const monthName = cursor.toLocaleString("en-US", {
    month: "long",
    year: "numeric",
  });

  const eventsByDay = new Map<number, number>();
  EVENTS.forEach((e) => {
    const d = new Date(e.date);
    if (
      d.getFullYear() === cursor.getFullYear() &&
      d.getMonth() === cursor.getMonth()
    ) {
      eventsByDay.set(d.getDate(), (eventsByDay.get(d.getDate()) ?? 0) + 1);
    }
  });

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-soft">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Calendar
          </p>
          <p className="text-base font-semibold">{monthName}</p>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() =>
              setCursor(
                new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1),
              )
            }
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setCursor(getMonth(new Date()))}
          >
            <span className="text-[10px] font-semibold uppercase tracking-wider">
              Today
            </span>
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() =>
              setCursor(
                new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1),
              )
            }
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <span
            key={i}
            className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground"
          >
            {d}
          </span>
        ))}
        {Array.from({ length: firstWeekday }).map((_, i) => (
          <span key={`b-${i}`} />
        ))}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const isToday =
            today.getFullYear() === cursor.getFullYear() &&
            today.getMonth() === cursor.getMonth() &&
            today.getDate() === day;
          const count = eventsByDay.get(day) ?? 0;
          return (
            <button
              key={day}
              className={cn(
                "relative flex aspect-square flex-col items-center justify-center rounded-lg text-xs font-medium transition-all hover:bg-surface-muted",
                isToday && "bg-primary text-primary-foreground hover:bg-primary",
                count > 0 && !isToday && "bg-primary-soft text-primary",
              )}
            >
              {day}
              {count > 0 && !isToday && (
                <span className="absolute bottom-1 h-1 w-1 rounded-full bg-primary" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function EventsPage() {
  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Gatherings"
        title="Events"
        description="Plan, publish, and steward every gathering — from Sunday service to outreach Saturdays."
        actions={
          <>
            <Tabs defaultValue="upcoming">
              <TabsList>
                <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
                <TabsTrigger value="past">Past</TabsTrigger>
                <TabsTrigger value="drafts">Drafts</TabsTrigger>
              </TabsList>
            </Tabs>
            <Button variant="primary">
              <CalendarPlus className="h-4 w-4" />
              Create event
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Upcoming events"
          value="14"
          delta={4.2}
          icon={CalendarDays}
          accent="primary"
        />
        <StatCard
          label="Avg. RSVP rate"
          value="68%"
          delta={3.1}
          icon={Users}
          accent="accent"
        />
        <StatCard
          label="Total registrations"
          value="2,184"
          delta={11.6}
          icon={Users}
          accent="info"
        />
        <StatCard
          label="Speakers booked"
          value="9"
          delta={1.0}
          icon={Mic2}
          accent="success"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="grid gap-4 sm:grid-cols-2">
          {EVENTS.map((e) => {
            const d = new Date(e.date);
            const pct = Math.round((e.rsvp / e.capacity) * 100);
            const attendees = [
              "Aaron Bekele",
              "Naomi Bekele",
              "David Mensah",
              "Esther Mwangi",
              "Caleb Owusu",
              "Lydia Tan",
            ];
            return (
              <Card key={e.id} interactive className="overflow-hidden">
                <div className="relative h-28 overflow-hidden">
                  <div
                    className={cn(
                      "absolute inset-0 bg-gradient-to-br",
                      typeAccent[e.type] ?? typeAccent.Service,
                    )}
                  />
                  <div className="absolute inset-0 cs-grid-bg opacity-40" />
                  <div className="relative flex h-full items-end justify-between p-4">
                    <Badge variant="outline" className="bg-surface/85 backdrop-blur">
                      {e.type}
                    </Badge>
                    <div className="rounded-xl border border-border bg-surface/85 px-3 py-1.5 text-center backdrop-blur">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        {d.toLocaleString("en-US", { month: "short" })}
                      </p>
                      <p className="text-base font-semibold leading-none">
                        {d.getDate()}
                      </p>
                    </div>
                  </div>
                </div>
                <CardHeader>
                  <CardTitle className="line-clamp-2 text-[15px]">
                    {e.title}
                  </CardTitle>
                  <p className="text-xs text-muted-foreground">{e.speaker}</p>
                </CardHeader>
                <CardContent className="space-y-3 pt-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {d.toLocaleTimeString("en-US", {
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {e.location}
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">RSVP</span>
                      <span className="font-semibold">
                        {e.rsvp.toLocaleString()} / {e.capacity.toLocaleString()}
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-muted">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="justify-between">
                  <AvatarGroup names={attendees} max={4} size="xs" />
                  <Button variant="outline" size="sm">
                    Manage
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>

        <div className="space-y-4">
          <MiniCalendar />
          <div className="rounded-2xl border border-border bg-surface p-5 shadow-soft">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              RSVP momentum
            </p>
            <p className="mt-2 text-2xl font-semibold tabular-nums">+184</p>
            <p className="text-xs text-muted-foreground">
              new RSVPs in the last 7 days
            </p>
            <div className="mt-4 space-y-2">
              {EVENTS.slice(0, 3).map((e) => {
                const pct = Math.round((e.rsvp / e.capacity) * 100);
                return (
                  <div key={e.id}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="truncate pr-2 text-muted-foreground">
                        {e.title.split("·")[0]}
                      </span>
                      <span className="font-semibold">{pct}%</span>
                    </div>
                    <div className="mt-1 h-1 overflow-hidden rounded-full bg-surface-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
