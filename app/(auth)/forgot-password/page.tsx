"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Mail,
  MailQuestion,
} from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import {
  Divider,
  FloatingInput,
  SubmitButton,
} from "@/components/auth/auth-form";

export default function ForgotPasswordPage() {
  const [loading, setLoading] = React.useState(false);
  const [sent, setSent] = React.useState(false);
  const [email, setEmail] = React.useState("pastor.eli@mountolive.org");

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSent(true);
    }, 900);
  }

  return (
    <AuthShell>
      <div className="rounded-3xl border border-border bg-surface/85 p-7 shadow-elevated backdrop-blur-xl sm:p-9">
        {!sent ? (
          <>
            <div className="space-y-1.5">
              <div className="mb-2 inline-flex items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 p-3 shadow-soft">
                <MailQuestion className="h-5 w-5 text-white" />
              </div>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-[28px]">
                Forgot password?
              </h2>
              <p className="text-sm text-muted-foreground">
                No worries — enter the email tied to your account and we&apos;ll
                send a secure reset link.
              </p>
            </div>

            <form onSubmit={onSubmit} className="mt-6 space-y-4">
              <FloatingInput
                label="Email address"
                type="email"
                name="email"
                icon={Mail}
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <SubmitButton loading={loading}>
                Send reset link
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </SubmitButton>
            </form>

            <div className="my-6">
              <Divider>or</Divider>
            </div>

            <Link
              href="/sign-in"
              className="group flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-surface text-sm font-medium text-foreground transition-all hover:border-primary/40 hover:bg-surface-muted"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
              Back to sign in
            </Link>
          </>
        ) : (
          <div className="cs-fade-up text-center">
            <div className="relative mx-auto inline-flex">
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 opacity-50 blur-xl" />
              <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 shadow-soft">
                <Check className="h-8 w-8 stroke-[3] text-white" />
              </div>
            </div>
            <h2 className="mt-5 text-2xl font-semibold tracking-tight">
              Check your inbox.
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              We sent a password reset link to{" "}
              <span className="font-semibold text-foreground">{email}</span>.
              The link expires in 30 minutes.
            </p>

            <div className="mt-6 rounded-2xl border border-dashed border-border bg-surface-muted/50 p-4 text-left">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Didn&apos;t get the email?
              </p>
              <ul className="mt-2 space-y-1 text-xs text-muted-foreground">
                <li>· Check your spam or promotions folder</li>
                <li>· Make sure you typed the right email</li>
                <li>· Wait up to 2 minutes for delivery</li>
              </ul>
            </div>

            <div className="mt-6 flex flex-col gap-2">
              <button
                onClick={() => {
                  setSent(false);
                }}
                className="text-sm font-semibold text-primary hover:underline"
              >
                Try a different email
              </button>
              <Link
                href="/sign-in"
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                Back to sign in
              </Link>
            </div>
          </div>
        )}
      </div>

      <p className="mt-5 text-center text-[11px] text-muted-foreground">
        Need help?{" "}
        <Link
          href="#"
          className="underline-offset-4 hover:underline"
        >
          Contact support
        </Link>
      </p>
    </AuthShell>
  );
}
