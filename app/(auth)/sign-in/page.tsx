"use client";

import Link from "next/link";
import { toast } from "sonner";
import { ShieldCheck } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { Divider, SocialButton } from "@/components/auth/auth-form";
import { ROUTES } from "@/lib/auth-config";

/** Seeded demo accounts — every role, same password. */
const DEMO_ACCOUNTS = [
  { role: "Admin", email: "admin@mountolive.org" },
  { role: "Pastor", email: "pastor@mountolive.org" },
  { role: "Accountant", email: "accountant@mountolive.org" },
  { role: "Member", email: "member@mountolive.org" },
];

export default function SignInPage() {
  const notConfigured = () =>
    toast.info("Social sign-in isn't enabled in this demo — use email below.");

  return (
    <AuthShell>
      <div className="rounded-3xl border border-border bg-surface/85 p-7 shadow-elevated backdrop-blur-xl sm:p-9">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">
            <ShieldCheck className="h-3 w-3" />
            Secure sign-in
          </span>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-[28px]">
            Welcome back.
          </h1>
          <p className="text-sm text-muted-foreground">
            Sign in to your ChurchSync workspace.
          </p>
        </div>

        <div className="mt-7 grid gap-2.5 sm:grid-cols-3">
          <SocialButton provider="google" label="Google" onClick={notConfigured} />
          <SocialButton provider="apple" label="Apple" onClick={notConfigured} />
          <SocialButton
            provider="microsoft"
            label="Microsoft"
            onClick={notConfigured}
          />
        </div>

        <div className="my-6">
          <Divider>or sign in with email</Divider>
        </div>

        <LoginForm />

        {/* Demo helper — remove alongside the mock backend. */}
        <div className="mt-6 rounded-xl border border-dashed border-border bg-surface-muted/50 p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Demo accounts · password{" "}
            <code className="font-mono text-primary">Password123!</code>
          </p>
          <ul className="mt-2 grid grid-cols-1 gap-1 sm:grid-cols-2">
            {DEMO_ACCOUNTS.map((account) => (
              <li
                key={account.email}
                className="flex items-center justify-between gap-2 text-[11px]"
              >
                <span className="font-medium text-foreground">
                  {account.role}
                </span>
                <span className="truncate font-mono text-muted-foreground">
                  {account.email}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-7 text-center text-xs text-muted-foreground">
          New to ChurchSync?{" "}
          <Link
            href={ROUTES.signUp}
            className="font-semibold text-primary transition-colors hover:underline"
          >
            Create a workspace
          </Link>
        </p>
      </div>

      <p className="mt-5 text-center text-[11px] text-muted-foreground">
        By continuing you agree to the{" "}
        <Link href="#" className="underline-offset-4 hover:underline">
          Terms
        </Link>{" "}
        and{" "}
        <Link href="#" className="underline-offset-4 hover:underline">
          Privacy Policy
        </Link>
        .
      </p>
    </AuthShell>
  );
}
