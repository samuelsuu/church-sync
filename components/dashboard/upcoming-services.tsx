import { Calendar, Clock, MapPin } from "lucide-react";
import { EVENTS } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";

const cardGrads = [
  "from-violet-500 to-fuchsia-500",
  "from-amber-400 to-orange-500",
  "from-emerald-400 to-teal-500",
  "from-sky-400 to-cyan-500",
];

export function UpcomingServices() {
  const upcoming = [...EVENTS]
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 4);
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-soft">
      <div className="flex items-center justify-between border-b border-border bg-gradient-to-r from-amber-400/15 via-transparent to-transparent px-5 py-4 sm:px-6">
        <div>
          <h3 className="text-base font-semibold tracking-tight">
            Upcoming services
          </h3>
          <p className="text-xs text-muted-foreground">
            Next 14 days at Mount Olive
          </p>
        </div>
        <Badge variant="primary">4 scheduled</Badge>
      </div>
      <ul className="divide-y divide-border cs-stagger">
        {upcoming.map((e, i) => {
          const d = new Date(e.date);
          const pct = Math.round((e.rsvp / e.capacity) * 100);
          const grad = cardGrads[i % cardGrads.length];
          return (
            <li
              key={e.id}
              className="group flex items-start gap-4 px-5 py-4 transition-colors hover:bg-surface-muted/60 sm:px-6"
            >
              <div
                className={`relative flex h-14 w-14 shrink-0 flex-col items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br ${grad} text-white shadow-soft transition-transform group-hover:scale-105`}
              >
                <span className="text-[10px] font-semibold uppercase tracking-widest text-white/85">
                  {d.toLocaleString("en-US", { month: "short" })}
                </span>
                <span className="text-lg font-semibold leading-none drop-shadow">
                  {d.getDate()}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">
                  {e.title}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {d.toLocaleTimeString("en-US", {
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {e.location}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {e.type}
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-muted">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${grad}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-muted-foreground">
                    {pct}% · {e.rsvp.toLocaleString()} RSVP
                  </span>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
