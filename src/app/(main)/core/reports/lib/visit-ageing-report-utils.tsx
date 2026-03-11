"use client";

import * as React from "react";
import { HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { VisitAgeingReportRow } from "@/app/(main)/core/reports/types/reports";

// ============================================================================
// CONSTANTS
// ============================================================================

export const AGEING_THRESHOLD_MS = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

// ============================================================================
// TYPES
// ============================================================================

export interface StatCardConfig {
  label: string;
  tooltip: string;
  footerText: string;
  count: number;
}

// ============================================================================
// PRIORITY BADGE
// ============================================================================

const PRIORITY_STYLES: Record<
  string,
  { badge: string; dot: string; text: string }
> = {
  low: {
    badge:
      "bg-green-100 dark:bg-green-800/60 border border-green-200 dark:border-green-700",
    dot: "bg-green-400 dark:bg-green-300",
    text: "text-green-900 dark:text-green-100 font-semibold",
  },
  medium: {
    badge:
      "bg-yellow-100 dark:bg-yellow-700/60 border border-yellow-200 dark:border-yellow-600",
    dot: "bg-yellow-400 dark:bg-yellow-200",
    text: "text-yellow-900 dark:text-yellow-100 font-semibold",
  },
  high: {
    badge:
      "bg-red-100 dark:bg-red-800/60 border border-red-200 dark:border-red-700",
    dot: "bg-red-400 dark:bg-red-300",
    text: "text-red-900 dark:text-red-100 font-semibold",
  },
  urgent: {
    badge:
      "bg-pink-200 dark:bg-pink-900/80 border border-pink-300 dark:border-pink-800",
    dot: "bg-pink-500 dark:bg-pink-300",
    text: "text-pink-900 dark:text-pink-100 font-semibold",
  },
  critical: {
    badge:
      "bg-red-200 dark:bg-red-900/80 border border-red-300 dark:border-red-800",
    dot: "bg-red-600 dark:bg-red-400",
    text: "text-red-900 dark:text-red-100 font-semibold",
  },
};

export function PriorityBadge({ priority }: { priority: string }) {
  const key = (priority ?? "low").toLowerCase();
  const style = PRIORITY_STYLES[key] ?? PRIORITY_STYLES.low;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs",
        style.badge
      )}
    >
      <span className={cn("size-1.5 rounded-full shrink-0", style.dot)} />
      <span className={style.text}>{priority}</span>
    </span>
  );
}

// ============================================================================
// STATUS BADGE
// ============================================================================

function getStatusVariant(status: string): {
  bg: string;
  text: string;
  border: string;
} {
  const s = (status ?? "").toLowerCase();
  if (s === "open")
    return {
      bg: "bg-blue-50 dark:bg-blue-900/30",
      text: "text-blue-700 dark:text-blue-300",
      border: "border-blue-200 dark:border-blue-700",
    };
  if (s.includes("accepted"))
    return {
      bg: "bg-green-50 dark:bg-green-900/30",
      text: "text-green-700 dark:text-green-300",
      border: "border-green-200 dark:border-green-700",
    };
  if (s.includes("rejected"))
    return {
      bg: "bg-red-50 dark:bg-red-900/30",
      text: "text-red-700 dark:text-red-300",
      border: "border-red-200 dark:border-red-700",
    };
  if (s === "closed")
    return {
      bg: "bg-slate-100 dark:bg-slate-800/50",
      text: "text-slate-600 dark:text-slate-400",
      border: "border-slate-200 dark:border-slate-700",
    };
  if (s === "resolved")
    return {
      bg: "bg-emerald-50 dark:bg-emerald-900/30",
      text: "text-emerald-700 dark:text-emerald-300",
      border: "border-emerald-200 dark:border-emerald-700",
    };
  if (s.includes("progress") || s.includes("started"))
    return {
      bg: "bg-orange-50 dark:bg-orange-900/30",
      text: "text-orange-700 dark:text-orange-300",
      border: "border-orange-200 dark:border-orange-700",
    };
  return {
    bg: "bg-muted",
    text: "text-muted-foreground",
    border: "border-border",
  };
}

export function StatusBadge({ status }: { status: string }) {
  const { bg, text, border } = getStatusVariant(status);
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        bg,
        text,
        border
      )}
    >
      {status}
    </span>
  );
}

// ============================================================================
// STATS HELPERS
// ============================================================================

function isClosed(row: VisitAgeingReportRow): boolean {
  return row.closed_at !== null || row.resolved_at !== null;
}

export function computeStats(results: VisitAgeingReportRow[]): StatCardConfig[] {
  const now = Date.now();
  const todayStr = new Date().toISOString().split("T")[0]; // "YYYY-MM-DD"

  const totalOpen = results.filter((r) => !isClosed(r)).length;

  const ageing = results.filter((r) => {
    if (isClosed(r)) return false;
    const age = now - new Date(r.created_at).getTime();
    return age > AGEING_THRESHOLD_MS;
  }).length;

  const unassigned = results.filter(
    (r) => r.assigned_user === null && !isClosed(r)
  ).length;

  const techResponseDelay = results.filter(
    (r) =>
      r.assigned_user !== null &&
      r.accepted_at === null &&
      r.accept_reject_flag === 0 &&
      !isClosed(r)
  ).length;

  const rejectedVisits = results.filter(
    (r) => r.accept_reject_flag === 2
  ).length;

  const scheduledNotStarted = results.filter(
    (r) =>
      r.scheduled_date !== null &&
      r.scheduled_date <= todayStr &&
      r.start_work_time === null &&
      !isClosed(r)
  ).length;

  return [
    {
      label: "Total Open Tickets",
      tooltip:
        "Count of tickets where neither closed_at nor resolved_at has been set — i.e. tickets that are still actively pending completion.",
      footerText: "Tickets currently awaiting completion",
      count: totalOpen,
    },
    {
      label: "Ageing Tickets",
      tooltip:
        "Open tickets (not closed or resolved) where the time elapsed since creation exceeds the 24-hour SLA threshold. These tickets are breaching the expected response window.",
      footerText: "Pending tickets breaching SLA window",
      count: ageing,
    },
    {
      label: "Unassigned Tickets",
      tooltip:
        "Open tickets that have not yet been assigned to any field agent (assigned_user is null). These are waiting for technician allocation.",
      footerText: "Tickets waiting for technician assignment",
      count: unassigned,
    },
    {
      label: "Technician Response Delay",
      tooltip:
        "Tickets assigned to a technician (assigned_user is set) but where the technician has not yet accepted or rejected the visit (accepted_at is null and accept_reject_flag is 0). Ticket is still open.",
      footerText: "Assigned tickets awaiting technician acceptance",
      count: techResponseDelay,
    },
    {
      label: "Rejected Visits",
      tooltip:
        "Count of visits explicitly rejected by a technician (accept_reject_flag = 2), regardless of current open/closed status. These require reassignment to another technician.",
      footerText: "Visits rejected by technicians, requires reassignment",
      count: rejectedVisits,
    },
    {
      label: "Scheduled Not Started",
      tooltip:
        "Open tickets whose scheduled_date is today or in the past, but where start_work_time is still null — meaning the technician has been scheduled but has not begun work yet.",
      footerText: "Technician has not begun scheduled work",
      count: scheduledNotStarted,
    },
  ];
}

// ============================================================================
// SINGLE STAT CELL
// ============================================================================

interface StatCellProps {
  config: StatCardConfig;
  className?: string;
}

export function StatCell({ config, className }: StatCellProps) {
  return (
    <div className={cn("flex flex-col px-4 py-3 min-w-0", className)}>
      {/* Label row with tooltip icon — always at top */}
      <div className="flex items-center justify-between gap-1.5 min-w-0">
        <p className="text-sm text-muted-foreground font-medium truncate">
          {config.label}
        </p>
        <Tooltip>
          <TooltipTrigger asChild>
            <HelpCircle className="size-5 shrink-0 text-muted-foreground cursor-pointer hover:text-foreground transition-colors" />
          </TooltipTrigger>
          <TooltipContent
            side="top"
            className="max-w-[240px] text-xs leading-relaxed"
          >
            {config.tooltip}
          </TooltipContent>
        </Tooltip>
      </div>

      {/* Count value */}
      <span className="text-xl font-medium text-foreground leading-none py-3">
        {config.count.toLocaleString()}
      </span>

      {/* Footer text — pinned to bottom */}
      <p className="text-xs text-muted-foreground leading-snug mt-auto">
        {config.footerText}
      </p>
    </div>
  );
}

export function StatCellSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-col px-4 py-3 min-w-0", className)}>
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-7 w-1/3 my-2" />
      <Skeleton className="h-3 w-full mt-auto" />
    </div>
  );
}

// ============================================================================
// BORDER CLASSES
// ============================================================================

// 2-col → 3-col (sm) → 6-col (md+) responsive border grid
export const cellBorders = [
  "border-r border-b md:border-b-0",
  "border-b sm:border-r md:border-r md:border-b-0",
  "border-r border-b sm:border-r-0 md:border-r md:border-b-0",
  "border-b sm:border-r sm:border-b-0 md:border-r",
  "border-r sm:border-r-0 md:border-r",
  "",
];
