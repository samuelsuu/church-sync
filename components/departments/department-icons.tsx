/**
 * Department icon & color vocabulary.
 *
 * The backend stores an icon as a short kebab-case key (e.g. `music-note`)
 * and a color as a hex string. This module maps those keys to Lucide icons
 * and exposes the option sets the create/edit form picks from.
 */

import {
  Baby,
  Book,
  Building2,
  Coffee,
  Flame,
  Globe,
  HeartHandshake,
  Mic2,
  Music,
  Shield,
  Sparkles,
  Users,
  Video,
  type LucideIcon,
} from "lucide-react";

/** Icon key → Lucide component. */
const ICON_MAP: Record<string, LucideIcon> = {
  "music-note": Music,
  music: Music,
  mic: Mic2,
  users: Users,
  baby: Baby,
  care: HeartHandshake,
  prayer: Flame,
  book: Book,
  globe: Globe,
  video: Video,
  coffee: Coffee,
  shield: Shield,
  sparkles: Sparkles,
};

/** Resolves a department icon key to a component, falling back gracefully. */
export function getDepartmentIcon(icon: string | null | undefined): LucideIcon {
  if (!icon) return Building2;
  return ICON_MAP[icon] ?? Building2;
}

/** The icon choices offered by the department form. */
export const ICON_OPTIONS: { value: string; label: string; Icon: LucideIcon }[] =
  [
    { value: "music-note", label: "Music", Icon: Music },
    { value: "mic", label: "Mic", Icon: Mic2 },
    { value: "users", label: "People", Icon: Users },
    { value: "baby", label: "Children", Icon: Baby },
    { value: "care", label: "Care", Icon: HeartHandshake },
    { value: "prayer", label: "Prayer", Icon: Flame },
    { value: "book", label: "Teaching", Icon: Book },
    { value: "globe", label: "Outreach", Icon: Globe },
    { value: "video", label: "Media", Icon: Video },
    { value: "coffee", label: "Hospitality", Icon: Coffee },
    { value: "shield", label: "Security", Icon: Shield },
    { value: "sparkles", label: "Other", Icon: Sparkles },
  ];

/** The color swatches offered by the department form. */
export const COLOR_OPTIONS = [
  "#6366F1",
  "#3B82F6",
  "#06B6D4",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#EC4899",
  "#8B5CF6",
] as const;

/** A safe default color when a department has none. */
export const DEFAULT_DEPARTMENT_COLOR = "#6366F1";
