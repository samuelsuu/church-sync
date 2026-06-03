"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, Moon, Sparkles, Sun, X } from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { cn } from "@/lib/utils";

const links = [
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "Customers", href: "#customers" },
  { label: "Demo", href: "/dashboard" },
];

export function MarketingNav() {
  const { theme, toggle } = useTheme();
  const [scrolled, setScrolled] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const isDark = theme === "dark";

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-all",
        scrolled
          ? "border-b border-border bg-surface/85 backdrop-blur-xl shadow-soft"
          : "border-b border-transparent bg-transparent",
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-2.5">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-amber-400 shadow-[0_8px_24px_-8px_rgb(124_92_255_/_0.55)] transition-transform group-hover:scale-105">
            <Sparkles className="h-4.5 w-4.5 text-white drop-shadow" />
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-surface bg-amber-400 cs-pulse" />
          </div>
          <span className="text-sm font-semibold tracking-tight sm:text-base">
            Church<span className="cs-gradient-text font-bold">Sync</span>
          </span>
        </Link>

        <nav className="ml-6 hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={toggle}
            aria-label="Toggle theme"
            className="rounded-xl border border-border bg-surface/80 p-2 text-muted-foreground backdrop-blur transition-colors hover:bg-surface hover:text-foreground"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <Link
            href="/sign-in"
            className="hidden rounded-xl px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-surface-muted sm:inline-flex"
          >
            Sign in
          </Link>
          <Link
            href="/sign-up"
            className="group relative hidden overflow-hidden rounded-xl px-4 py-2 text-sm font-semibold text-white shadow-[0_10px_28px_-10px_rgb(124_92_255_/_0.6)] transition-all hover:-translate-y-0.5 hover:shadow-[0_14px_36px_-10px_rgb(124_92_255_/_0.75)] sm:inline-flex"
          >
            <span
              aria-hidden
              className="absolute inset-0 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-amber-400 bg-[length:200%_100%] transition-[background-position] duration-500 group-hover:bg-[position:100%_0]"
            />
            <span className="relative">Start free</span>
          </Link>

          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label="Toggle menu"
            className="rounded-xl border border-border bg-surface/80 p-2 text-muted-foreground backdrop-blur transition-colors hover:bg-surface hover:text-foreground md:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border bg-surface/95 px-4 py-4 backdrop-blur-xl md:hidden">
          <nav className="flex flex-col gap-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
              >
                {l.label}
              </Link>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-border pt-3">
              <Link
                href="/sign-in"
                onClick={() => setOpen(false)}
                className="rounded-xl border border-border px-3 py-2 text-center text-sm font-medium text-foreground transition-colors hover:bg-surface-muted"
              >
                Sign in
              </Link>
              <Link
                href="/sign-up"
                onClick={() => setOpen(false)}
                className="rounded-xl bg-gradient-to-r from-violet-600 via-fuchsia-500 to-amber-400 px-3 py-2 text-center text-sm font-semibold text-white"
              >
                Start free
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
