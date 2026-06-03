"use client";

import * as React from "react";
import Link from "next/link";
import { Moon, Sparkles, Sun } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { BrandedPanel } from "./branded-panel";

export function AuthShell({ children }: { children: React.ReactNode }) {
  const { theme, toggle } = useTheme();
  const isDark = theme === "dark";

  return (
    <div className="relative flex min-h-screen w-full bg-background text-foreground">
      <BrandedPanel />

      {/* Compact branded header for mobile */}
      <header className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-5 py-4 lg:hidden">
        <Link href="/" className="flex items-center gap-2">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-amber-400 shadow-soft">
            <Sparkles className="h-4.5 w-4.5 text-white" />
          </div>
          <span className="text-sm font-semibold">
            Church<span className="cs-gradient-text font-bold">Sync</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={toggle}
          aria-label="Toggle theme"
          className="rounded-xl border border-border bg-surface/80 p-2 text-muted-foreground backdrop-blur transition-colors hover:bg-surface hover:text-foreground"
        >
          {isDark ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>
      </header>

      <div className="relative flex flex-1 items-center justify-center px-4 py-12 sm:px-8 lg:px-12">
        {/* Theme toggle visible on lg+ */}
        <button
          type="button"
          onClick={toggle}
          aria-label="Toggle theme"
          className="absolute right-6 top-6 hidden rounded-xl border border-border bg-surface/80 p-2 text-muted-foreground backdrop-blur transition-colors hover:bg-surface hover:text-foreground lg:inline-flex"
        >
          {isDark ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>

        <div className="relative mt-12 w-full max-w-md cs-fade-up lg:mt-0">
          {/* Glow behind the card */}
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-br from-violet-500/25 via-fuchsia-500/15 to-amber-400/20 opacity-70 blur-3xl"
          />
          {children}
        </div>
      </div>
    </div>
  );
}
