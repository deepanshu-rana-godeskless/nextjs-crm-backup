"use client";

import * as React from "react";
import { UsersRound } from "lucide-react";
import { DatePickerWithRange } from "../field-agents-visit-summary/date-picker-with-range";
import { ComboBox } from "@/components/ui/combobox";
import type { Group } from "@/app/(main)/core/reports/types/reports";

// ============================================================================
// PROPS
// ============================================================================

interface GroupAtGlanceHeaderProps {
  groups: Group[];
  selectedGroupId: number | null;
  onGroupChange: (groupId: number | null) => void;
  onDateChange: (from: string, to: string) => void;
  loading: boolean;
  showInfoBanner?: boolean;
}

// ============================================================================
// COMPONENT
// ============================================================================

export function GroupAtGlanceHeader({
  groups,
  selectedGroupId,
  onGroupChange,
  onDateChange,
  loading,
  showInfoBanner = false,
}: GroupAtGlanceHeaderProps) {
  // Convert groups to combobox options (only showing name)
  const groupOptions = groups.map((group) => ({
    value: String(group.id),
    label: group.name,
  }));

  const handleGroupChange = (value: string | null) => {
    if (value) {
      onGroupChange(Number(value));
    } else {
      onGroupChange(null);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* ── Row 1: Title + Description ──────────────────────────────────── */}
      <div className="flex items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <UsersRound className="size-5" />
        </div>
        <div className="min-w-0">
          <h2 className="text-lg font-semibold text-foreground leading-tight">
            Group at Glance
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Analyze the performance of a specific group during the selected date range.
          </p>
        </div>
      </div>

      {/* ── Row 2: Group Selection + Date Picker (same row) ───────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-end gap-4 w-full">
        {/* Group Selection - Left side with restricted width */}
        <div className="w-full sm:w-80 shrink-0">
          <label className="text-sm font-medium text-foreground mb-2 block">
            Select Group
          </label>
          <ComboBox
            options={groupOptions}
            value={selectedGroupId ? String(selectedGroupId) : null}
            onChange={handleGroupChange}
            placeholder="Search and select Groups"
            disabled={loading}
            className="w-full"
          />
        </div>

        {/* Date Picker - Right side */}
        <div className="w-full sm:w-auto sm:ml-auto">
          <label className="text-sm font-medium text-foreground mb-2 block">
            Date Range
          </label>
          <DatePickerWithRange onDateChange={onDateChange} />
        </div>
      </div>
      {!selectedGroupId && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-800 p-4">
          <p className="text-sm text-amber-800 dark:text-amber-200">
            <span className="font-semibold">Select a group above</span> to view performance metrics and analytics
          </p>
        </div>
      )}
    </div>
  );
}
