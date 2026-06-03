"use client";

import {
  ArrowUpRight,
  Clock,
  Headphones,
  Mic2,
  Play,
  Plus,
  Search,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { SectionHeader } from "@/components/ui/section";
import { StatCard } from "@/components/ui/stat-card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SERMONS } from "@/lib/mock-data";
import { cn, formatDate, formatCompact } from "@/lib/utils";

const series = ["Kingdom Calling", "Faith Foundations", "Worship Notes", "Family by Design"];

export default function SermonsPage() {
  const trend = SERMONS.map((s) => ({ v: s.plays }));
  const featured = SERMONS[0];

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Word"
        title="Sermons"
        description="Every message preached, recorded, and ready to be shared with the world."
        actions={
          <>
            <div className="relative hidden sm:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search sermons…" className="w-64 pl-9" />
            </div>
            <Button variant="primary">
              <Plus className="h-4 w-4" />
              Upload sermon
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Sermons published"
          value="148"
          delta={5.4}
          icon={Mic2}
          trend={trend}
          accent="primary"
        />
        <StatCard
          label="Total plays"
          value="124.6k"
          delta={18.2}
          icon={Play}
          trend={trend}
          accent="accent"
        />
        <StatCard
          label="Avg. listen time"
          value="32m"
          delta={2.1}
          icon={Headphones}
          trend={trend}
          accent="info"
        />
        <StatCard
          label="Active series"
          value="6"
          delta={1.0}
          icon={ArrowUpRight}
          trend={trend}
          accent="success"
        />
      </div>

      <Card className="relative overflow-hidden">
        <div className="absolute inset-0 cs-gradient opacity-80" />
        <div className="relative grid gap-6 p-6 sm:grid-cols-[1fr_auto] sm:items-center sm:p-8">
          <div>
            <Badge variant="accent">Featured · This week</Badge>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
              {featured.title}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {featured.series} · {featured.speaker}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {featured.duration}
              </span>
              <span>·</span>
              <span>{formatDate(featured.date)}</span>
              <span>·</span>
              <span>{formatCompact(featured.plays)} plays</span>
            </div>
            <div className="mt-5 flex gap-2">
              <Button variant="primary">
                <Play className="h-4 w-4" />
                Play sermon
              </Button>
              <Button variant="outline">Download notes</Button>
            </div>
          </div>
          <div className="flex h-32 w-32 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent shadow-elevated sm:h-40 sm:w-40">
            <Play className="h-12 w-12 text-white" fill="white" />
          </div>
        </div>
      </Card>

      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All sermons</TabsTrigger>
          {series.map((s) => (
            <TabsTrigger key={s} value={s}>
              {s}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SERMONS.map((s, i) => (
          <Card key={s.id} interactive>
            <CardHeader>
              <div className="flex items-start justify-between gap-3">
                <div
                  className={cn(
                    "flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br shadow-soft",
                    i % 3 === 0
                      ? "from-primary to-chart-4"
                      : i % 3 === 1
                        ? "from-accent to-chart-5"
                        : "from-info to-chart-3",
                  )}
                >
                  <Play className="h-5 w-5 text-white" fill="white" />
                </div>
                <Badge variant="outline">{s.series}</Badge>
              </div>
              <CardTitle className="mt-1 line-clamp-2 text-[15px]">
                {s.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <div className="flex items-center gap-2">
                <Avatar name={s.speaker} size="xs" />
                <p className="text-xs text-muted-foreground">{s.speaker}</p>
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {s.duration}
                </span>
                <span>{formatDate(s.date)}</span>
                <span className="inline-flex items-center gap-1">
                  <Play className="h-3 w-3" />
                  {formatCompact(s.plays)}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
