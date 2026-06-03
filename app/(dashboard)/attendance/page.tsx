"use client";

/**
 * Attendance — fully wired to the live `/api/attendance` + `/api/services`
 * endpoints.
 *
 *   • Analytics — GET /api/attendance/analytics  (totals, status mix, trend)
 *   • Services  — the gatherings attendance is logged against
 *   • Records   — the member check-ins themselves (list + CRUD)
 *
 * Mutations in the records panel refresh the analytics so the headline
 * figures stay in sync.
 */

import * as React from "react";
import { SectionHeader } from "@/components/ui/section";
import { AttendanceAnalytics } from "@/components/attendance/attendance-analytics";
import { AttendancePanel } from "@/components/attendance/attendance-panel";
import { ServiceTemplatesPanel } from "@/components/services/service-templates-panel";
import { ServicesPanel } from "@/components/services/services-panel";
import { useAttendanceAnalytics } from "@/hooks";
import type { AnalyticsRange } from "@/types/attendance";

/** Builds an ISO `{ from, to }` range covering the last `days` days. */
function rangeFromKey(key: string): AnalyticsRange {
  const days = Number(key) || 90;
  const to = new Date();
  const from = new Date();
  from.setDate(from.getDate() - days);
  return { from: from.toISOString(), to: to.toISOString() };
}

export default function AttendancePage() {
  const [rangeKey, setRangeKey] = React.useState("90");
  const range = React.useMemo(() => rangeFromKey(rangeKey), [rangeKey]);

  const { data, isLoading, error, refetch } = useAttendanceAnalytics(range);

  // Bumped when a template changes — remounts the occurrences panel so newly
  // generated services show up immediately.
  const [occurrencesKey, setOccurrencesKey] = React.useState(0);

  return (
    <div className="space-y-6">
      <SectionHeader
        eyebrow="Engagement"
        title="Attendance"
        description="Track who shows up, where, and how often — services, check-ins, and trends in one place."
      />

      <AttendanceAnalytics
        data={data}
        isLoading={isLoading}
        error={error}
        rangeKey={rangeKey}
        onRangeChange={setRangeKey}
        onRetry={() => void refetch()}
      />

      {/* Recurring templates generate the service occurrences below them. */}
      <ServiceTemplatesPanel
        onChanged={() => setOccurrencesKey((k) => k + 1)}
      />
      <ServicesPanel key={occurrencesKey} />

      {/* Records panel refreshes analytics on every check-in / edit / delete. */}
      <AttendancePanel onChanged={() => void refetch()} />
    </div>
  );
}
