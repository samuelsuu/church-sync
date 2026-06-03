import Link from "next/link";
import { Compass } from "lucide-react";
import { ROUTES } from "@/lib/auth-config";

/** App-wide 404 screen. */
export default function NotFound() {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center gap-5 bg-background px-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-soft text-primary">
        <Compass className="h-8 w-8" />
      </div>
      <div className="space-y-1.5">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
          404
        </p>
        <h1 className="text-xl font-semibold tracking-tight">
          This page wandered off
        </h1>
        <p className="max-w-md text-sm text-muted-foreground">
          The page you&apos;re looking for doesn&apos;t exist or may have moved.
        </p>
      </div>
      <Link
        href={ROUTES.home}
        className="inline-flex h-10 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-soft transition-all hover:brightness-110"
      >
        Return home
      </Link>
    </div>
  );
}
