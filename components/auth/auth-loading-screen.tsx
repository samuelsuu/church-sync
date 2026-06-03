import { Sparkles } from "lucide-react";

/**
 * Full-screen branded loader shown while the session is being restored
 * (auth hydration) or while a redirect is in flight.
 */
export function AuthLoadingScreen({
  label = "Restoring your session…",
}: {
  label?: string;
}) {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center gap-6 bg-background px-6">
      <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-amber-400 shadow-elevated">
        <Sparkles className="h-7 w-7 text-white drop-shadow" />
        <span className="absolute -inset-2 rounded-3xl border-2 border-primary/30 cs-pulse" />
      </div>

      <div className="flex items-center gap-2.5 text-sm font-medium text-muted-foreground">
        <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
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
        {label}
      </div>
    </div>
  );
}
