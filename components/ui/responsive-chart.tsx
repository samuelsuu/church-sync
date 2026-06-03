"use client";

import * as React from "react";
import { ResponsiveContainer } from "recharts";

/**
 * SSR-safe wrapper around Recharts' ResponsiveContainer. Renders a placeholder
 * until the component has mounted so the container can measure correctly.
 */
export function ResponsiveChart({
  children,
  className,
}: {
  children: React.ReactElement;
  className?: string;
}) {
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);
  if (!mounted) {
    return <div className={className ?? "h-full w-full cs-skeleton rounded-xl"} />;
  }
  return (
    <ResponsiveContainer width="100%" height="100%">
      {children}
    </ResponsiveContainer>
  );
}
