"use client";

import * as React from "react";
import { Copy, QrCode, RefreshCw, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

function QrPattern({ seed = 1 }: { seed?: number }) {
  // deterministic pseudo-random QR-like pattern
  const cells = 21;
  const data: boolean[] = [];
  let s = seed * 9301;
  for (let i = 0; i < cells * cells; i++) {
    s = (s * 9301 + 49297) % 233280;
    data.push(s / 233280 > 0.5);
  }
  const corner = (cx: number, cy: number) =>
    cx < 7 && cy < 7
      ? (cx === 0 || cx === 6 || cy === 0 || cy === 6 ||
        (cx >= 2 && cx <= 4 && cy >= 2 && cy <= 4))
      : null;

  return (
    <svg
      viewBox={`0 0 ${cells} ${cells}`}
      className="h-44 w-44 rounded-xl bg-white p-2 shadow-inner"
      role="img"
      aria-label="QR code"
    >
      {Array.from({ length: cells }).map((_, y) =>
        Array.from({ length: cells }).map((__, x) => {
          const tl = corner(x, y);
          const tr = corner(cells - 1 - x, y);
          const bl = corner(x, cells - 1 - y);
          const forced = tl ?? tr ?? bl;
          const on = forced ?? data[y * cells + x];
          if (!on) return null;
          return (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width={1}
              height={1}
              fill="#0a0a14"
              rx={0.18}
            />
          );
        }),
      )}
    </svg>
  );
}

export function QrCheckIn() {
  const [seed, setSeed] = React.useState(7);
  const [secondsLeft, setSecondsLeft] = React.useState(60);

  React.useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setSeed((v) => v + 1);
          return 60;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-soft">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <div>
          <h3 className="text-base font-semibold tracking-tight">
            QR check-in
          </h3>
          <p className="text-xs text-muted-foreground">
            Rotating code · Sunday morning service
          </p>
        </div>
        <Badge variant="success">
          <ShieldCheck className="h-3 w-3" />
          Live
        </Badge>
      </div>
      <div className="grid gap-4 p-5 sm:grid-cols-[auto_1fr] sm:items-center">
        <div className="relative">
          <div className="absolute inset-0 -m-1 rounded-2xl bg-gradient-to-br from-primary to-accent opacity-40 blur-md" />
          <div className="relative">
            <QrPattern seed={seed} />
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Service code
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold tracking-[0.18em]">
            MO-{String(seed).padStart(2, "0")}24
          </p>
          <p className="mt-3 text-xs text-muted-foreground">
            Code refreshes in{" "}
            <span className="font-semibold text-foreground">
              {secondsLeft}s
            </span>{" "}
            for security.
          </p>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl border border-border bg-background p-2.5">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Checked in
              </p>
              <p className="text-base font-semibold tabular-nums">847</p>
            </div>
            <div className="rounded-xl border border-border bg-background p-2.5">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                First-time
              </p>
              <p className="text-base font-semibold tabular-nums">31</p>
            </div>
            <div className="rounded-xl border border-border bg-background p-2.5">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Online
              </p>
              <p className="text-base font-semibold tabular-nums">512</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="outline" size="sm">
              <Copy className="h-3.5 w-3.5" />
              Copy link
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSeed((s) => s + 1);
                setSecondsLeft(60);
              }}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Rotate
            </Button>
            <Button variant="primary" size="sm">
              <QrCode className="h-3.5 w-3.5" />
              Open kiosk
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
