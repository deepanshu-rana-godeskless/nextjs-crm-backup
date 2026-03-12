"use client";

import * as React from "react";
import { Users } from "lucide-react";
import { DatePickerWithRange } from "../field-agents-visit-summary/date-picker-with-range";
import { GroupVisitSummaryStatsCards } from "./group-visit-summary-stats-cards";
import type { GroupReportRow } from "@/app/(main)/core/reports/types/reports";

// ============================================================================
// PROPS
// ============================================================================

interface GroupVisitSummaryHeaderProps {
  data: GroupReportRow[];
  onDateChange: (from: string, to: string) => void;
}

// ============================================================================
// COMPONENT
// ============================================================================

export function GroupVisitSummaryHeader({
  data,
  onDateChange,
}: GroupVisitSummaryHeaderProps) {
  return (
    <div className="flex flex-col gap-5">
      {/* ── Row 1: Title + Date Picker ──────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Users className="size-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-foreground leading-tight">
              Group Visit Summary
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              Compare the performance of groups based on visit response and resolution.
            </p>
          </div>
        </div>

        {/* Date Picker — right-aligned */}
        <div className="shrink-0">
          <DatePickerWithRange onDateChange={onDateChange} />
        </div>
      </div>

      {/* ── Row 2: Stats Cards ──────────────────────────────────────────── */}
      <GroupVisitSummaryStatsCards data={data} />
    </div>
  );
}

