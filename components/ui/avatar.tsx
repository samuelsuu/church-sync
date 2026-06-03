import * as React from "react";
import { cn, initials } from "@/lib/utils";

interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  name: string;
  src?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  status?: "online" | "offline" | "away" | null;
}

const sizes: Record<NonNullable<AvatarProps["size"]>, string> = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-9 w-9 text-sm",
  lg: "h-11 w-11 text-sm",
  xl: "h-14 w-14 text-base",
};

const gradients = [
  "from-indigo-500 to-violet-500",
  "from-purple-500 to-fuchsia-500",
  "from-amber-500 to-orange-500",
  "from-emerald-500 to-teal-500",
  "from-sky-500 to-cyan-500",
  "from-rose-500 to-pink-500",
];

function hash(str: string) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h << 5) - h + str.charCodeAt(i);
  return Math.abs(h);
}

export function Avatar({
  name,
  src,
  size = "md",
  status,
  className,
  ...props
}: AvatarProps) {
  const gradient = gradients[hash(name) % gradients.length];

  return (
    <div
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white shadow-sm bg-gradient-to-br",
        gradient,
        sizes[size],
        className,
      )}
      {...props}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={name}
          className="h-full w-full rounded-full object-cover"
        />
      ) : (
        <span>{initials(name)}</span>
      )}
      {status && (
        <span
          className={cn(
            "absolute right-0 bottom-0 block h-2.5 w-2.5 rounded-full ring-2 ring-surface",
            status === "online" && "bg-success",
            status === "offline" && "bg-muted-foreground",
            status === "away" && "bg-warning",
          )}
        />
      )}
    </div>
  );
}

export function AvatarGroup({
  names,
  max = 4,
  size = "sm",
}: {
  names: string[];
  max?: number;
  size?: AvatarProps["size"];
}) {
  const visible = names.slice(0, max);
  const remaining = names.length - visible.length;
  return (
    <div className="flex -space-x-2">
      {visible.map((n) => (
        <Avatar
          key={n}
          name={n}
          size={size}
          className="ring-2 ring-surface"
        />
      ))}
      {remaining > 0 && (
        <div
          className={cn(
            "inline-flex items-center justify-center rounded-full bg-surface-muted text-xs font-semibold text-muted-foreground ring-2 ring-surface",
            sizes[size ?? "sm"],
          )}
        >
          +{remaining}
        </div>
      )}
    </div>
  );
}
