"use client";

import * as React from "react";
import {
  ArrowDownToLine,
  Banknote,
  CreditCard,
  Filter,
  HandCoins,
  Plus,
  Search,
  Smartphone,
  TrendingUp,
  Wallet,
} from "lucide-react";
import {
  DonationsTrendChart,
  DonationTypeChart,
} from "@/components/dashboard/charts";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { SectionHeader } from "@/components/ui/section";
import { StatCard } from "@/components/ui/stat-card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DONATIONS, DONATION_TRENDS, TOP_DONORS_LIST } from "@/lib/mock-data";
import { formatCurrency, formatDate } from "@/lib/utils";

const methodIcons = {
  Card: CreditCard,
  Bank: Banknote,
  Cash: Wallet,
  Mobile: Smartphone,
  ACH: Banknote,
} as const;

export default function DonationsPage() {
  const [type, setType] = React.useState("all");
  const [method, setMethod] = React.useState("all");
  const [search, setSearch] = React.useState("");

  const totalYTD = DONATION_TRENDS.reduce(
    (s, m) => s + m.tithes + m.offerings + m.missions,
    0,
  );
  const trendData = DONATION_TRENDS.slice(-8).map((m) => ({
    v: m.tithes + m.offerings + m.missions,
  }));

  const filtered = DONATIONS.filter((d) => {
    if (type !== "all" && d.type !== type) return false;
    if (method !== "all" && d.method !== method) return false;
    if (search && !d.donor.toLowerCase().includes(search.toLowerCase()))
      return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Giving"
        title="Donations"
        description="A trustworthy view of every gift — analytics, transactions, and top stewards."
        actions={
          <>
            <Button variant="outline">
              <ArrowDownToLine className="h-4 w-4" />
              Export
            </Button>
            <Button variant="primary">
              <Plus className="h-4 w-4" />
              Record donation
            </Button>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total revenue (YTD)"
          value={formatCurrency(totalYTD)}
          delta={8.7}
          icon={HandCoins}
          trend={trendData}
          accent="primary"
        />
        <StatCard
          label="Monthly growth"
          value="+12.4%"
          delta={3.2}
          icon={TrendingUp}
          trend={trendData}
          accent="accent"
          hint="vs. previous month"
        />
        <StatCard
          label="Avg. gift size"
          value="$184.20"
          delta={5.1}
          icon={Wallet}
          trend={trendData}
          trendType="bar"
          accent="info"
        />
        <StatCard
          label="Recurring donors"
          value="642"
          delta={9.8}
          icon={CreditCard}
          trend={trendData}
          accent="success"
          hint="38% of gifts are recurring"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <DonationsTrendChart />
        </div>
        <DonationTypeChart />
      </div>

      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <div className="rounded-2xl border border-border bg-surface shadow-soft">
          <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div>
              <h3 className="text-base font-semibold">Transactions</h3>
              <p className="text-xs text-muted-foreground">
                Latest gifts across all funds
              </p>
            </div>
            <Tabs defaultValue="all">
              <TabsList>
                <TabsTrigger value="all">All</TabsTrigger>
                <TabsTrigger value="completed">Completed</TabsTrigger>
                <TabsTrigger value="pending">Pending</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="flex flex-col gap-2 border-b border-border p-4 sm:flex-row sm:items-center sm:px-5">
            <div className="relative max-w-xs flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search donors…"
                className="pl-9"
              />
            </div>
            <Select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="all">All types</option>
              <option>Tithe</option>
              <option>Offering</option>
              <option>Missions</option>
              <option>Building Fund</option>
            </Select>
            <Select value={method} onChange={(e) => setMethod(e.target.value)}>
              <option value="all">All methods</option>
              <option>Card</option>
              <option>Bank</option>
              <option>Cash</option>
              <option>Mobile</option>
              <option>ACH</option>
            </Select>
            <Button variant="outline" size="md" className="sm:ml-auto">
              <Filter className="h-4 w-4" />
              Date range
            </Button>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Donor</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.slice(0, 10).map((d) => {
                const Icon = methodIcons[d.method];
                return (
                  <TableRow key={d.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar name={d.donor} size="sm" />
                        <div className="leading-tight">
                          <p className="text-sm font-medium">{d.donor}</p>
                          <p className="text-xs text-muted-foreground">{d.id}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{d.type}</Badge>
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Icon className="h-3.5 w-3.5" />
                        {d.method}
                      </span>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDate(d.date)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          d.status === "Completed"
                            ? "success"
                            : d.status === "Pending"
                              ? "warning"
                              : "danger"
                        }
                      >
                        {d.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-semibold tabular-nums">
                      {formatCurrency(d.amount)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>

        <div className="rounded-2xl border border-border bg-surface shadow-soft">
          <div className="border-b border-border px-5 py-4">
            <h3 className="text-base font-semibold">Top donors</h3>
            <p className="text-xs text-muted-foreground">
              Cumulative giving · this season
            </p>
          </div>
          <ol className="divide-y divide-border">
            {TOP_DONORS_LIST.map((d, i) => (
              <li
                key={d.name}
                className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-surface-muted/60"
              >
                <span className="w-5 text-xs font-bold text-muted-foreground">
                  {i + 1}
                </span>
                <Avatar name={d.name} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-medium">{d.name}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {i === 0 ? "Pillar" : i < 3 ? "Anchor" : "Seed"} giver
                  </p>
                </div>
                <span className="text-sm font-semibold tabular-nums">
                  {formatCurrency(d.amount)}
                </span>
              </li>
            ))}
          </ol>
          <div className="border-t border-border p-3">
            <Button variant="ghost" size="sm" className="w-full">
              View leaderboard
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
