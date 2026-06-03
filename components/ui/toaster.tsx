"use client";

/**
 * App-wide toast host. Wraps `sonner` and syncs it with the active theme so
 * notifications match light/dark mode. Mounted once in the root layout.
 */

import { Toaster as SonnerToaster } from "sonner";
import { useTheme } from "@/components/theme-provider";

export function Toaster() {
  const { theme } = useTheme();

  return (
    <SonnerToaster
      theme={theme}
      position="top-right"
      richColors
      closeButton
      toastOptions={{
        classNames: {
          toast:
            "rounded-xl border border-border bg-surface text-foreground shadow-elevated",
          description: "text-muted-foreground",
        },
      }}
    />
  );
}
