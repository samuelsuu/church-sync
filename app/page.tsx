"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BellRing,
  Building2,
  CalendarClock,
  CalendarDays,
  Check,
  HandCoins,
  Heart,
  Mic2,
  PlayCircle,
  Quote,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import { MarketingNav } from "@/components/marketing/navbar";
import { DashboardPreview } from "@/components/marketing/dashboard-preview";

const features = [
  {
    title: "Member directory",
    desc: "Every soul, every story. Smart profiles, families, milestones, baptisms, and follow-ups in one tap.",
    icon: Users,
    grad: "from-violet-500 to-fuchsia-500",
  },
  {
    title: "Digital giving",
    desc: "Tithes, offerings, and missions over Stripe, ACH, Mobile, and PayPal. Receipts auto-issued, statements one click away.",
    icon: HandCoins,
    grad: "from-amber-400 to-orange-500",
  },
  {
    title: "Attendance & check-in",
    desc: "Rotating QR kiosks, RFID, family check-in, and online viewer tracking — all unified into one Sunday view.",
    icon: CalendarClock,
    grad: "from-emerald-400 to-teal-500",
  },
  {
    title: "Events & RSVPs",
    desc: "Plan, publish, and steward gatherings with capacity, waitlist, ticketing, and post-event analytics built in.",
    icon: CalendarDays,
    grad: "from-rose-400 to-pink-500",
  },
  {
    title: "Sermons & content",
    desc: "Upload once. Distribute everywhere. Auto-generated transcripts, chapters, and study guides — included.",
    icon: Mic2,
    grad: "from-cyan-400 to-sky-500",
  },
  {
    title: "Roles & departments",
    desc: "Granular permissions for finance, media, eldership, and volunteers — without writing a single config file.",
    icon: Building2,
    grad: "from-indigo-500 to-violet-600",
  },
];

const stats = [
  { value: "1,840+", label: "churches" },
  { value: "47", label: "countries" },
  { value: "$184M", label: "in giving processed" },
  { value: "99.99%", label: "uptime SLA" },
];

const tiers = [
  {
    name: "Seed",
    price: "$0",
    period: "forever",
    desc: "For new church plants. Up to 100 members.",
    cta: "Get started",
    features: [
      "Member directory",
      "Basic giving (Stripe)",
      "1 admin seat",
      "Community support",
    ],
    accent: "border-border bg-surface",
    button:
      "bg-surface text-foreground border border-border hover:bg-surface-muted",
    featured: false,
  },
  {
    name: "Anchor",
    price: "$79",
    period: "per month",
    desc: "For growing churches. Up to 2,000 members.",
    cta: "Start free trial",
    features: [
      "Everything in Seed",
      "Unlimited admin seats",
      "QR check-in + kiosk",
      "Recurring giving + ACH",
      "Events & RSVPs",
      "Email support",
    ],
    accent:
      "border-primary/40 bg-surface shadow-elevated ring-1 ring-primary/20",
    button:
      "text-white bg-gradient-to-r from-violet-600 via-fuchsia-500 to-amber-400 shadow-[0_10px_30px_-10px_rgb(124_92_255_/_0.55)] hover:-translate-y-0.5",
    featured: true,
  },
  {
    name: "Cathedral",
    price: "Custom",
    period: "let's talk",
    desc: "Multi-campus and enterprise ministries.",
    cta: "Contact sales",
    features: [
      "Everything in Anchor",
      "Multi-campus dashboards",
      "Advanced analytics & API",
      "Dedicated success manager",
      "SOC 2, SSO, audit log",
    ],
    accent: "border-border bg-surface",
    button:
      "bg-foreground text-background hover:opacity-90",
    featured: false,
  },
];

const customers = [
  {
    name: "Pastor Naomi Bekele",
    role: "Lead Pastor, Mount Olive Cathedral",
    quote:
      "ChurchSync replaced four tools and gave us our Sundays back. We grew 38% in a year without burning out a single staff member.",
    color: "from-violet-500 to-fuchsia-500",
  },
  {
    name: "David Mensah",
    role: "Executive Pastor, Grace Community",
    quote:
      "From check-in to giving to follow-up — every step our people take is finally one connected story we can shepherd.",
    color: "from-amber-400 to-orange-500",
  },
  {
    name: "Lydia Tan",
    role: "Operations Director, Hillside Chapel",
    quote:
      "Our finance team closed the month in 24 minutes instead of 3 days. I almost cried. ChurchSync is genuinely a gift.",
    color: "from-emerald-400 to-teal-500",
  },
];

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <MarketingNav />

      {/* ────── Hero ────── */}
      <section className="cs-aurora relative">
        <div className="absolute inset-0 cs-grid-bg opacity-40" />
        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-4 pb-20 pt-16 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:px-8 lg:pb-28 lg:pt-24">
          <div className="cs-fade-up">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-surface/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary shadow-soft backdrop-blur">
              <Sparkles className="h-3 w-3" />
              ChurchSync v2.4 · Now with AI insights
            </span>
            <h1 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              The modern <span className="cs-gradient-text">Ministry OS</span>
              <br />
              for the church that&apos;s growing.
            </h1>
            <p className="mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">
              One beautiful place for members, giving, attendance, events, sermons,
              and the next generation. Trusted by 1,840+ churches across 47
              countries.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/sign-in"
                className="group relative inline-flex h-12 items-center justify-center gap-2 overflow-hidden rounded-2xl px-6 text-sm font-semibold text-white shadow-[0_14px_36px_-12px_rgb(124_92_255_/_0.6)] transition-all hover:-translate-y-0.5 hover:shadow-[0_18px_48px_-12px_rgb(124_92_255_/_0.8)]"
              >
                <span
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-amber-400 bg-[length:200%_100%] transition-[background-position] duration-500 group-hover:bg-[position:100%_0]"
                />
                <span className="relative inline-flex items-center gap-2">
                  Sign in to dashboard
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
              <Link
                href="/sign-up"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-border bg-surface/80 px-6 text-sm font-semibold text-foreground backdrop-blur transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-soft"
              >
                Start free trial
              </Link>
              <Link
                href="/dashboard"
                className="group inline-flex h-12 items-center justify-center gap-2 px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <PlayCircle className="h-5 w-5 text-primary transition-transform group-hover:scale-110" />
                See the live demo
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-500" />
                14-day free trial
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-500" />
                No credit card
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-emerald-500" />
                Cancel anytime
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                SOC 2 · GDPR
              </span>
            </div>
          </div>

          <div className="cs-fade-up" style={{ animationDelay: "180ms" }}>
            <DashboardPreview />
          </div>
        </div>

        {/* Trust band */}
        <div className="relative border-t border-border bg-surface/60 backdrop-blur">
          <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-y-4 px-4 py-6 sm:px-6 lg:px-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              Trusted by churches around the world
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-semibold text-muted-foreground">
              {[
                "Mount Olive",
                "Grace Community",
                "Hillside Chapel",
                "Living Vine",
                "Cornerstone NYC",
                "Selah Collective",
              ].map((n) => (
                <span
                  key={n}
                  className="inline-flex items-center gap-1 opacity-70 transition-opacity hover:opacity-100"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-br from-violet-500 to-amber-400" />
                  {n}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ────── Stats ────── */}
      <section className="border-b border-border">
        <div className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-6 px-4 py-12 sm:grid-cols-4 sm:px-6 lg:px-8 lg:py-16">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-3xl font-semibold tracking-tight sm:text-4xl">
                <span className="cs-gradient-text">{s.value}</span>
              </p>
              <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ────── Features ────── */}
      <section id="features" className="relative">
        <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
              <Zap className="h-3 w-3" />
              Everything you need
            </span>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-[40px]">
              One platform. <span className="cs-gradient-text">Every workflow.</span>
            </h2>
            <p className="mt-3 text-base text-muted-foreground">
              ChurchSync replaces a stack of half-built tools with a single,
              joyful product designed for the people who actually do ministry.
            </p>
          </div>

          <div className="cs-stagger mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="group relative overflow-hidden rounded-2xl border border-border bg-surface p-6 shadow-soft transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-elevated"
                >
                  <div
                    className={`pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gradient-to-br ${f.grad} opacity-50 blur-2xl transition-opacity group-hover:opacity-80`}
                  />
                  <div className="relative">
                    <div
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${f.grad} text-white shadow-soft ring-1 ring-white/15`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold tracking-tight">
                      {f.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-muted-foreground">
                      {f.desc}
                    </p>
                    <Link
                      href="/sign-up"
                      className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary transition-colors hover:underline"
                    >
                      Learn more
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ────── Testimonials ────── */}
      <section
        id="customers"
        className="relative border-y border-border bg-surface/60"
      >
        <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent-foreground dark:text-accent">
              <Heart className="h-3 w-3" />
              Loved by leaders
            </span>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-[40px]">
              Built with pastors,{" "}
              <span className="cs-gradient-text">for pastors.</span>
            </h2>
          </div>

          <div className="cs-stagger mt-14 grid gap-5 lg:grid-cols-3">
            {customers.map((c) => (
              <figure
                key={c.name}
                className="relative rounded-2xl border border-border bg-surface p-6 shadow-soft"
              >
                <Quote className="absolute -top-3 left-5 h-6 w-6 rounded-full bg-surface p-1 text-primary" />
                <blockquote className="text-[15px] leading-relaxed text-foreground">
                  &ldquo;{c.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br ${c.color} text-xs font-bold text-white shadow-soft`}
                  >
                    {c.name
                      .split(" ")
                      .map((p) => p[0])
                      .slice(0, 2)
                      .join("")}
                  </span>
                  <div className="leading-tight">
                    <p className="text-sm font-semibold">{c.name}</p>
                    <p className="text-xs text-muted-foreground">{c.role}</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ────── Pricing ────── */}
      <section id="pricing" className="relative">
        <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
              <BellRing className="h-3 w-3" />
              Honest pricing
            </span>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-[40px]">
              Start free.{" "}
              <span className="cs-gradient-text">Grow without surprises.</span>
            </h2>
            <p className="mt-3 text-base text-muted-foreground">
              Transparent monthly pricing, generous limits, no per-member fees.
            </p>
          </div>

          <div className="mt-14 grid gap-5 lg:grid-cols-3">
            {tiers.map((t) => (
              <div
                key={t.name}
                className={`relative flex flex-col rounded-3xl border p-7 transition-all ${t.accent} ${
                  t.featured ? "lg:-mt-4 lg:scale-[1.02]" : ""
                }`}
              >
                {t.featured && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-violet-600 via-fuchsia-500 to-amber-400 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white shadow-soft">
                    Most popular
                  </span>
                )}
                <p className="text-sm font-semibold tracking-tight">{t.name}</p>
                <p className="mt-3 text-4xl font-semibold tracking-tight">
                  {t.price}
                  <span className="ml-1 text-sm font-normal text-muted-foreground">
                    {t.period}
                  </span>
                </p>
                <p className="mt-2 text-sm text-muted-foreground">{t.desc}</p>

                <ul className="my-7 space-y-2.5">
                  {t.features.map((f) => (
                    <li
                      key={f}
                      className="flex items-start gap-2 text-sm text-foreground"
                    >
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-white">
                        <Check className="h-2.5 w-2.5 stroke-[3]" />
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>

                <Link
                  href={t.featured ? "/sign-up" : "/sign-in"}
                  className={`group relative mt-auto inline-flex h-11 items-center justify-center gap-2 overflow-hidden rounded-xl text-sm font-semibold transition-all ${t.button}`}
                >
                  <span className="relative inline-flex items-center gap-2">
                    {t.cta}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ────── Final CTA ────── */}
      <section className="relative border-t border-border">
        <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="relative overflow-hidden rounded-3xl border border-border bg-surface p-10 shadow-soft sm:p-14">
            <div className="cs-aurora absolute inset-0 opacity-90" />
            <div className="absolute inset-0 cs-grid-bg opacity-40" />
            <div className="relative grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-surface/80 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary backdrop-blur">
                  <Sparkles className="h-3 w-3" />
                  Free for the first 100 members, forever
                </span>
                <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight sm:text-[40px]">
                  Your Sunday deserves <br className="hidden sm:block" />
                  <span className="cs-gradient-text">better tools.</span>
                </h2>
                <p className="mt-3 max-w-xl text-base text-muted-foreground">
                  Sign in to your existing workspace, or create a new one in 60
                  seconds. No credit card. No setup call required.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-stretch">
                <Link
                  href="/sign-in"
                  className="group relative inline-flex h-12 items-center justify-center gap-2 overflow-hidden rounded-2xl px-6 text-sm font-semibold text-white shadow-[0_14px_36px_-12px_rgb(124_92_255_/_0.6)] transition-all hover:-translate-y-0.5"
                >
                  <span
                    aria-hidden
                    className="absolute inset-0 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-amber-400 bg-[length:200%_100%] transition-[background-position] duration-500 group-hover:bg-[position:100%_0]"
                  />
                  <span className="relative inline-flex items-center gap-2">
                    Sign in
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
                <Link
                  href="/sign-up"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-2xl border border-border bg-surface/85 px-6 text-sm font-semibold text-foreground backdrop-blur transition-all hover:-translate-y-0.5 hover:border-primary/40"
                >
                  Create workspace
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ────── Footer ────── */}
      <footer className="border-t border-border bg-surface/60">
        <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <Link href="/" className="flex items-center gap-2.5">
                <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-amber-400 shadow-soft">
                  <Sparkles className="h-4.5 w-4.5 text-white" />
                </div>
                <span className="text-sm font-semibold">
                  Church<span className="cs-gradient-text font-bold">Sync</span>
                </span>
              </Link>
              <p className="mt-3 text-xs text-muted-foreground">
                The modern Ministry OS. Built with love for the global church.
              </p>
            </div>
            {[
              {
                title: "Product",
                items: ["Features", "Pricing", "Live demo", "Roadmap"],
              },
              {
                title: "Resources",
                items: ["Help center", "API docs", "Status", "Security"],
              },
              {
                title: "Company",
                items: ["About", "Customers", "Careers", "Contact"],
              },
            ].map((col) => (
              <div key={col.title}>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                  {col.title}
                </p>
                <ul className="mt-3 space-y-2">
                  {col.items.map((it) => (
                    <li key={it}>
                      <Link
                        href="#"
                        className="text-sm text-foreground/80 transition-colors hover:text-foreground"
                      >
                        {it}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 sm:flex-row">
            <p className="text-xs text-muted-foreground">
              © 2026 ChurchSync, Inc. All rights reserved.
            </p>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <Link href="#" className="hover:text-foreground">
                Terms
              </Link>
              <Link href="#" className="hover:text-foreground">
                Privacy
              </Link>
              <Link href="#" className="hover:text-foreground">
                Cookies
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
