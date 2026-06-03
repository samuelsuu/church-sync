"use client";

import * as React from "react";
import { Check, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

interface FloatingInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  hint?: string;
  error?: string;
}

export const FloatingInput = React.forwardRef<
  HTMLInputElement,
  FloatingInputProps
>(({ label, icon: Icon, hint, error, id, className, type, ...props }, ref) => {
  const reactId = React.useId();
  const inputId = id ?? reactId;
  const [show, setShow] = React.useState(false);
  const isPassword = type === "password";
  const inputType = isPassword ? (show ? "text" : "password") : type;

  return (
    <div className="space-y-1.5">
      <div
        className={cn(
          "group relative rounded-xl border border-border bg-surface transition-all focus-within:border-primary/60 focus-within:shadow-[0_0_0_4px_rgb(124_92_255_/_0.15)]",
          error && "border-rose-500/60 focus-within:border-rose-500",
          className,
        )}
      >
        {Icon && (
          <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary" />
        )}
        <input
          ref={ref}
          id={inputId}
          type={inputType}
          placeholder=" "
          className={cn(
            "peer block w-full bg-transparent px-3.5 pt-5 pb-2 text-sm text-foreground outline-none placeholder:text-transparent",
            Icon && "pl-10",
            isPassword && "pr-10",
          )}
          {...props}
        />
        <label
          htmlFor={inputId}
          className={cn(
            "pointer-events-none absolute top-3.5 left-3.5 text-xs font-medium text-muted-foreground transition-all",
            Icon && "left-10",
            "peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-[13px]",
            "peer-focus:top-1.5 peer-focus:translate-y-0 peer-focus:text-[10px] peer-focus:font-semibold peer-focus:uppercase peer-focus:tracking-wider peer-focus:text-primary",
            "peer-[:not(:placeholder-shown)]:top-1.5 peer-[:not(:placeholder-shown)]:translate-y-0 peer-[:not(:placeholder-shown)]:text-[10px] peer-[:not(:placeholder-shown)]:font-semibold peer-[:not(:placeholder-shown)]:uppercase peer-[:not(:placeholder-shown)]:tracking-wider",
          )}
        >
          {label}
        </label>
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground"
            aria-label={show ? "Hide password" : "Show password"}
          >
            {show ? (
              <EyeOff className="h-4 w-4" />
            ) : (
              <Eye className="h-4 w-4" />
            )}
          </button>
        )}
      </div>
      {error ? (
        <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  );
});
FloatingInput.displayName = "FloatingInput";

interface SocialButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  provider: "google" | "apple" | "microsoft";
  label?: string;
}

export function SocialButton({
  provider,
  label,
  className,
  ...props
}: SocialButtonProps) {
  const icons = {
    google: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
        <path
          fill="#EA4335"
          d="M12 10.2v3.9h5.5c-.2 1.4-1.6 4-5.5 4-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.4 14.6 2.5 12 2.5 6.9 2.5 2.8 6.6 2.8 11.9S6.9 21.3 12 21.3c6.9 0 9.4-4.8 9.4-7.4 0-.5 0-.9-.1-1.3H12z"
        />
        <path
          fill="#34A853"
          d="M3.9 7.4l3.1 2.3c.8-1.6 2.4-2.8 4.4-2.8 1.2 0 2.3.4 3.1 1.2L17 5.6C15.5 4.2 13.6 3.4 11.4 3.4c-3.2 0-6 1.9-7.5 4z"
          opacity="0"
        />
      </svg>
    ),
    apple: (
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden>
        <path d="M16.4 12.7c0-2.4 2-3.5 2.1-3.6-1.1-1.6-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.7.9-.8 0-2-.9-3.3-.8-1.7 0-3.2 1-4.1 2.5-1.7 3-.4 7.4 1.2 9.8.8 1.2 1.8 2.5 3.1 2.4 1.2-.1 1.7-.8 3.2-.8s1.9.8 3.2.8c1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8-.1 0-2.5-.9-2.5-3.8zM14 4.7c.7-.8 1.1-1.9 1-3-.9 0-2.1.6-2.7 1.4-.6.7-1.2 1.8-1 2.9 1 .1 2-.5 2.7-1.3z" />
      </svg>
    ),
    microsoft: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
        <path fill="#f25022" d="M3 3h8.5v8.5H3z" />
        <path fill="#7fba00" d="M12.5 3H21v8.5h-8.5z" />
        <path fill="#00a4ef" d="M3 12.5h8.5V21H3z" />
        <path fill="#ffb900" d="M12.5 12.5H21V21h-8.5z" />
      </svg>
    ),
  };
  const labels = {
    google: "Continue with Google",
    apple: "Continue with Apple",
    microsoft: "Continue with Microsoft",
  };

  return (
    <button
      type="button"
      className={cn(
        "group relative flex h-11 w-full items-center justify-center gap-2.5 overflow-hidden rounded-xl border border-border bg-surface text-sm font-medium text-foreground transition-all hover:border-primary/40 hover:bg-surface-muted hover:shadow-soft",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
        className,
      )}
      {...props}
    >
      <span className="relative">{icons[provider]}</span>
      <span className="relative">{label ?? labels[provider]}</span>
    </button>
  );
}

export function Checkbox({
  label,
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: React.ReactNode }) {
  return (
    <label className="group flex cursor-pointer items-center gap-2">
      <span className="relative flex h-4 w-4 items-center justify-center">
        <input
          type="checkbox"
          className={cn("peer sr-only", className)}
          {...props}
        />
        <span className="h-4 w-4 rounded border border-border bg-surface transition-colors peer-checked:border-primary peer-checked:bg-gradient-to-br peer-checked:from-violet-500 peer-checked:to-fuchsia-500 peer-focus-visible:ring-2 peer-focus-visible:ring-ring/40" />
        <Check className="pointer-events-none absolute h-3 w-3 scale-0 stroke-[3] text-white transition-transform peer-checked:scale-100" />
      </span>
      <span className="select-none text-xs text-muted-foreground transition-colors group-hover:text-foreground">
        {label}
      </span>
    </label>
  );
}

export function SubmitButton({
  children,
  loading,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return (
    <button
      type="submit"
      disabled={loading || props.disabled}
      className={cn(
        "group relative flex h-11 w-full items-center justify-center gap-2 overflow-hidden rounded-xl text-sm font-semibold text-white shadow-[0_10px_30px_-10px_rgb(124_92_255_/_0.55)] transition-all hover:shadow-[0_14px_40px_-10px_rgb(124_92_255_/_0.75)] hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        className="absolute inset-0 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-amber-400 bg-[length:200%_100%] transition-[background-position] duration-500 group-hover:bg-[position:100%_0]"
      />
      <span className="relative inline-flex items-center gap-2">
        {loading ? (
          <>
            <svg
              className="h-4 w-4 animate-spin"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeOpacity="0.25"
                strokeWidth="3"
              />
              <path
                d="M22 12a10 10 0 0 1-10 10"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
            Working on it…
          </>
        ) : (
          children
        )}
      </span>
    </button>
  );
}

export function PasswordStrength({ value }: { value: string }) {
  const score = React.useMemo(() => {
    let s = 0;
    if (value.length >= 8) s += 1;
    if (/[A-Z]/.test(value)) s += 1;
    if (/[0-9]/.test(value)) s += 1;
    if (/[^A-Za-z0-9]/.test(value)) s += 1;
    return s;
  }, [value]);
  const labels = ["Too short", "Weak", "Fair", "Strong", "Excellent"];
  const colors = [
    "bg-border",
    "bg-rose-500",
    "bg-amber-500",
    "bg-emerald-500",
    "bg-gradient-to-r from-emerald-500 to-cyan-500",
  ];
  return (
    <div className="space-y-1">
      <div className="flex gap-1.5">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-colors",
              i < score ? colors[score] : "bg-border",
            )}
          />
        ))}
      </div>
      <p className="text-[11px] text-muted-foreground">
        Strength:{" "}
        <span className="font-medium text-foreground">{labels[score]}</span>
      </p>
    </div>
  );
}

export function Divider({ children }: { children?: React.ReactNode }) {
  return (
    <div className="relative my-1 flex items-center gap-3">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
      {children && (
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {children}
        </span>
      )}
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-border to-transparent" />
    </div>
  );
}
