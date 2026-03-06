"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import {
  computeStats,
  StatCell,
  StatCellSkeleton,
  cellBorders,
} from "@/app/(main)/core/reports/lib/visit-ageing-report-utils";
import type { VisitAgeingReportRow } from "@/app/(main)/core/reports/types/reports";

// ============================================================================
// PROPS
// ============================================================================

interface VisitAgeingReportSummaryStatsCardsProps {
  results: VisitAgeingReportRow[];
  loading?: boolean;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export function VisitAgeingReportSummaryStatsCards({
  results,
  loading = false,
}: VisitAgeingReportSummaryStatsCardsProps) {
  const stats = React.useMemo(() => computeStats(results), [results]);

  return (
    <div className="w-full rounded-lg border border-border overflow-hidden">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6">
        {loading
          ? cellBorders.map((borders, i) => (
              <StatCellSkeleton key={i} className={cn(cellBorders[i])} />
            ))
          : stats.map((config, index) => (
              <StatCell
                key={config.label}
                config={config}
                className={cn(cellBorders[index])}
              />
            ))}
      </div>
    </div>
  );
}
