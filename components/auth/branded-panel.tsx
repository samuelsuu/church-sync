"use client";

import * as React from "react";
import {
  ArrowRight,
  Church,
  HandCoins,
  Heart,
  Quote,
  Sparkles,
  Users,
} from "lucide-react";
import Link from "next/link";

const quotes = [
  {
    text:
      "ChurchSync gave us our Sundays back. We grew 38% in a year without burning out our staff.",
    author: "Pastor Naomi Bekele",
    role: "Lead Pastor, Mount Olive Cathedral",
  },
  {
    text:
      "From check-in to giving to follow-up — every step our people take is finally one connected story.",
    author: "David Mensah",
    role: "Executive Pastor, Grace Community Church",
  },
  {
    text:
      "Our finance team closed the month in 24 minutes instead of 3 days. I almost cried.",
    author: "Lydia Tan",
    role: "Operations Director, Hillside Chapel",
  },
];

const stats = [
  { value: "2,418", label: "members", icon: Users },
  { value: "$486k", label: "giving YTD", icon: HandCoins },
  { value: "94%", label: "retention", icon: Heart },
];

export function BrandedPanel() {
  const [idx, setIdx] = React.useState(0);
  React.useEffect(() => {
    const id = setInterval(
      () => setIdx((i) => (i + 1) % quotes.length),
      6500,
    );
    return () => clearInterval(id);
  }, []);
  const q = quotes[idx];

  return (
    <div className="relative hidden lg:flex lg:w-[44%] xl:w-[48%] flex-col overflow-hidden border-r border-border bg-surface text-foreground">
      <div className="cs-aurora absolute inset-0" />
      <div className="absolute inset-0 cs-grid-bg opacity-30" />

      {/* Floating decorative shapes */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-16 top-1/3 h-44 w-44 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 opacity-25 blur-3xl cs-float"
        style={{ animationDuration: "6s" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute right-10 top-20 h-32 w-32 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 opacity-25 blur-3xl cs-float"
        style={{ animationDuration: "7s", animationDelay: "1.5s" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-12 bottom-32 h-40 w-40 rounded-full bg-gradient-to-br from-cyan-400 to-sky-500 opacity-25 blur-3xl cs-float"
        style={{ animationDuration: "8s", animationDelay: "0.8s" }}
      />

      <div className="relative z-10 flex h-full flex-col p-10 xl:p-14">
        <Link href="/" className="group flex items-center gap-2.5">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-amber-400 shadow-[0_12px_32px_-12px_rgb(124_92_255_/_0.65)] transition-transform group-hover:scale-105">
            <Sparkles className="h-5 w-5 text-white drop-shadow" />
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-surface bg-amber-400 cs-pulse" />
          </div>
          <span className="text-lg font-semibold tracking-tight">
            Church<span className="cs-gradient-text font-bold">Sync</span>
          </span>
        </Link>

        <div className="mt-16 max-w-md cs-fade-up">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-surface/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary shadow-soft backdrop-blur">
            <Church className="h-3 w-3" />
            Ministry OS · v2.4
          </span>
          <h1 className="mt-5 text-4xl font-semibold leading-[1.1] tracking-tight xl:text-5xl">
            Where every soul,
            <br />
            every gift, every gathering{" "}
            <span className="cs-gradient-text">finds its home.</span>
          </h1>
          <p className="mt-4 text-[15px] text-muted-foreground">
            Trusted by 1,840+ churches across 47 countries. One beautiful place
            for members, giving, attendance, and the next generation.
          </p>
        </div>

        <div
          className="mt-10 max-w-md cs-fade-up"
          style={{ animationDelay: "120ms" }}
        >
          <div className="cs-ring-gradient relative rounded-2xl border border-border bg-surface/85 p-5 shadow-soft backdrop-blur">
            <Quote className="absolute -top-3 left-5 h-6 w-6 rounded-full bg-surface p-1 text-primary" />
            <div className="relative">
              <p key={idx} className="text-[15px] leading-relaxed text-foreground cs-fade-in">
                &ldquo;{q.text}&rdquo;
              </p>
              <div className="mt-4 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-xs font-bold text-white">
                  {q.author
                    .split(" ")
                    .map((p) => p[0])
                    .slice(0, 2)
                    .join("")}
                </div>
                <div>
                  <p className="text-sm font-semibold">{q.author}</p>
                  <p className="text-xs text-muted-foreground">{q.role}</p>
                </div>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-1.5">
              {quotes.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setIdx(i)}
                  aria-label={`Show testimonial ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    i === idx
                      ? "w-8 bg-primary"
                      : "w-1.5 bg-border hover:bg-muted-foreground/40"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <div
          className="mt-auto grid grid-cols-3 gap-3 cs-fade-up"
          style={{ animationDelay: "200ms" }}
        >
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.label}
                className="rounded-xl border border-border bg-surface/70 p-3 backdrop-blur"
              >
                <Icon className="h-4 w-4 text-primary" />
                <p className="mt-2 text-xl font-semibold tracking-tight">
                  {s.value}
                </p>
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  {s.label}
                </p>
              </div>
            );
          })}
        </div>

        <div
          className="mt-6 flex items-center justify-between text-[11px] text-muted-foreground cs-fade-up"
          style={{ animationDelay: "260ms" }}
        >
          <span>© 2026 ChurchSync, Inc.</span>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
          >
            See the live demo
            <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}
