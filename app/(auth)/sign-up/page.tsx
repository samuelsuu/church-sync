"use client";

import Link from "next/link";
import { Building2, Check } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { CreateWorkspaceForm } from "@/components/auth/create-workspace-form";
import { ROUTES } from "@/lib/auth-config";

const FEATURES = [
  "Unlimited members & a complete directory",
  "Recurring digital giving (Stripe + ACH)",
  "QR & kiosk check-in for every service",
  "14-day free trial · no card required",
];

export default function SignUpPage() {
  return (
    <AuthShell>
      <div className="rounded-3xl border border-border bg-surface/85 p-7 shadow-elevated backdrop-blur-xl sm:p-9">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-500/10 to-amber-400/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">
            <Building2 className="h-3 w-3" />
            Free 14-day trial
          </span>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-[28px]">
            Plant your <span className="cs-gradient-text">workspace.</span>
          </h1>
          <p className="text-sm text-muted-foreground">
            Create your church workspace — you become its first administrator.
          </p>
        </div>

        <ul className="my-6 grid grid-cols-1 gap-1.5">
          {FEATURES.map((feature) => (
            <li
              key={feature}
              className="flex items-center gap-2 text-xs text-muted-foreground"
            >
              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-white">
                <Check className="h-2.5 w-2.5 stroke-[3]" />
              </span>
              {feature}
            </li>
          ))}
        </ul>

        <CreateWorkspaceForm />

        <p className="mt-7 text-center text-xs text-muted-foreground">
          Already have an account?{" "}
          <Link
            href={ROUTES.signIn}
            className="font-semibold text-primary transition-colors hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>

      <p className="mt-5 text-center text-[11px] text-muted-foreground">
        Trusted by 1,840+ churches · SOC 2 Type II · GDPR ready
      </p>
    </AuthShell>
  );
}
