"use client";

import * as React from "react";
import { Clock } from "lucide-react";
import { DatePickerWithRange } from "../field-agents-visit-summary/date-picker-with-range";

// ============================================================================
// PROPS
// ============================================================================

interface VisitAgeingReportHeaderProps {
  onDateChange: (from: string, to: string) => void;
}

// ============================================================================
// COMPONENT
// ============================================================================

export function VisitAgeingReportHeader({
  onDateChange,
}: VisitAgeingReportHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      {/* ── Left: Icon + Title + Subtitle ───────────────────────────────── */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Clock className="size-5" />
        </div>
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-foreground leading-tight">
            Visit Ageing Report
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Track visit age, status, and SLA breaches across your field operations.
          </p>
        </div>
      </div>

      {/* ── Right: Date Picker ───────────────────────────────────────────── */}
      <div className="shrink-0">
        <DatePickerWithRange onDateChange={onDateChange} />
      </div>
    </div>
  );
}
