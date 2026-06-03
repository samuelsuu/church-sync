import { CalendarDays, HandCoins, UserPlus } from "lucide-react";
import { RECENT_ACTIVITY } from "@/lib/mock-data";
import { relativeTime } from "@/lib/utils";

const icons = {
  donation: HandCoins,
  member: UserPlus,
  event: CalendarDays,
};

const accents = {
  donation: "from-emerald-400 to-teal-500",
  member: "from-violet-500 to-fuchsia-500",
  event: "from-amber-400 to-orange-500",
};

export function ActivityFeed() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-soft">
      <div className="flex items-center justify-between border-b border-border bg-gradient-to-r from-primary-soft/40 via-transparent to-transparent px-5 py-4 sm:px-6">
        <div>
          <h3 className="text-base font-semibold tracking-tight">
            Recent activity
          </h3>
          <p className="text-xs text-muted-foreground">
            Live across donations, members, and events
          </p>
        </div>
        <button className="text-xs font-medium text-primary hover:underline">
          View all
        </button>
      </div>
      <ol className="relative space-y-1 px-3 py-2 cs-stagger">
        {RECENT_ACTIVITY.map((it, i) => {
          const Icon = icons[it.kind];
          const grad = accents[it.kind];
          return (
            <li
              key={i}
              className="group flex items-start gap-3 rounded-xl px-3 py-2.5 transition-all hover:bg-surface-muted"
            >
              <div className="relative">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${grad} text-white shadow-soft transition-transform group-hover:scale-110`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                {i === 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-surface" />
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">
                  {it.title}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {it.sub}
                </p>
              </div>
              <span className="shrink-0 text-[11px] text-muted-foreground">
                {relativeTime(it.at)}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
