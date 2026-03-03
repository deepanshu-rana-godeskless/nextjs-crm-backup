"use client";

import * as React from "react";
import { TrendingUp } from "lucide-react";
import { DatePickerWithRange } from "./date-picker-with-range";
import { StatsCards } from "./stats-cards";

// ============================================================================
// PROPS
// ============================================================================

interface FieldAgentVisitSummaryHeaderProps {
  onDateChange: (from: string, to: string) => void;
}

// ============================================================================
// COMPONENT
// ============================================================================

export function FieldAgentVisitSummaryHeader({
  onDateChange,
}: FieldAgentVisitSummaryHeaderProps) {
  return (
    <div className="flex flex-col gap-5">
      {/* ── Row 1: Title + Date Picker ──────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <TrendingUp className="size-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-foreground leading-tight">
              Field Agents Visit Summary
            </h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              Compare the performance of field agents based on visit response and resolution.
            </p>
          </div>
        </div>

        {/* Date Picker — right-aligned */}
        <div className="shrink-0">
          <DatePickerWithRange onDateChange={onDateChange} />
        </div>
      </div>

      {/* ── Row 2: Stats Cards ──────────────────────────────────────────── */}
      <StatsCards />
    </div>
  );
}
