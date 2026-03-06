"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, HelpCircle } from "lucide-react";
import { formatSecondsToTime, formatTotalHours } from "@/app/(main)/core/reports/lib/group-visit-summary-utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { GroupReportRow } from "@/app/(main)/core/reports/types/reports";

// ============================================================================
// TYPES
// ============================================================================

interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  tooltip?: string;
  calculation?: string;
  trend?: {
    value: string;
    direction: "up" | "down" | "neutral";
  };
  className?: string;
}

interface GroupVisitSummaryStatsCardsProps {
  data: GroupReportRow[];
}

// ============================================================================
// SINGLE STAT CELL
// ============================================================================

function StatCell({ label, value, subtext, tooltip, calculation, trend, className }: StatCardProps) {
  const content = (
    <div
      className={cn(
        "flex flex-col justify-center gap-1 px-4 py-3 min-w-0",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground font-medium truncate">{label}</p>
        {calculation && (
          <Tooltip delayDuration={200}>
            <TooltipTrigger asChild>
              <HelpCircle className="w-5 h-5 cursor-pointer text-muted-foreground hover:text-foreground transition-colors" />
            </TooltipTrigger>
            <TooltipContent side="right" className="text-xs max-w-xs">
              {calculation}
            </TooltipContent>
          </Tooltip>
        )}
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xl font-medium text-foreground leading-none my-2">
          {value}
        </span>
        {trend && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 text-xs font-semibold rounded-sm px-1.5 py-0.5",
              trend.direction === "up" &&
                "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400",
              trend.direction === "down" &&
                "bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400",
              trend.direction === "neutral" &&
                "bg-muted text-muted-foreground"
            )}
          >
            {trend.direction === "up" && (
              <TrendingUp className="w-3 h-3" />
            )}
            {trend.direction === "down" && (
              <TrendingDown className="w-3 h-3" />
            )}
            {trend.value}
          </span>
        )}
      </div>
      {subtext && (
        <p className="text-xs text-muted-foreground truncate">{subtext}</p>
      )}
    </div>
  );

  if (tooltip) {
    return (
      <Tooltip delayDuration={200}>
        <TooltipTrigger asChild>
          <div className="cursor-pointer">{content}</div>
        </TooltipTrigger>
        <TooltipContent side="top" className="text-xs max-w-xs">
          {tooltip}
        </TooltipContent>
      </Tooltip>
    );
  }

  return content;
}

// ============================================================================
// STATS CARDS ROW
// ============================================================================

export function GroupVisitSummaryStatsCards({
  data = [],
}: GroupVisitSummaryStatsCardsProps) {
  // Calculate aggregations
  const stats = React.useMemo(() => {
    if (!data || data.length === 0) {
      return {
        totalActiveVisits: 0,
        mostLoadedGroup: "None",
        mostLoadedCount: 0,
        mostLoadedTooltip: "No active visits across any group",
        slowestGroup: "None",
        slowestTime: 0,
        slowestTooltip: "No response times recorded yet",
        fastestGroup: "None",
        fastestTime: 0,
        fastestTooltip: "No resolution times recorded yet",
        totalHours: 0,
        travelPercentage: 0,
        travelPercentageStr: "0%",
        travelTotalSeconds: 0,
      };
    }

    // 1. Total Active Visits (sum of open_visits)
    const totalActiveVisits = data.reduce((sum, group) => sum + (group.open_visits || 0), 0);

    // 2. Most Loaded Group (max open_visits)
    const mostLoadedGroup = data.reduce((max, group) => {
      return (group.open_visits || 0) > (max.open_visits || 0) ? group : max;
    }, data[0]);

    // 3. Slowest Responding Group (max avg_response_time) - exclude zero values
    const groupsWithResponseTime = data.filter(g => (g.avg_response_time || 0) > 0);
    const slowestGroup = groupsWithResponseTime.length > 0
      ? groupsWithResponseTime.reduce((max, group) => {
          return (group.avg_response_time || 0) > (max.avg_response_time || 0) ? group : max;
        }, groupsWithResponseTime[0])
      : data[0];

    // 4. Fastest Resolution Group (min avg_resolution_time) - exclude zero values
    const groupsWithResolutionTime = data.filter(g => (g.avg_resolution_time || 0) > 0);
    const fastestGroup = groupsWithResolutionTime.length > 0
      ? groupsWithResolutionTime.reduce((min, group) => {
          return (group.avg_resolution_time || 0) < (min.avg_resolution_time || 0) ? group : min;
        }, groupsWithResolutionTime[0])
      : data[0];

    // 5. Total Field Hours (sum of total_time)
    const totalTimeSeconds = data.reduce((sum, group) => sum + (group.total_time || 0), 0);

    // 6. Travel Time Percentage
    const totalTravelSeconds = data.reduce((sum, group) => sum + (group.total_travel_time || 0), 0);
    const travelPercentageRaw = totalTimeSeconds > 0 
      ? (totalTravelSeconds / totalTimeSeconds) * 100
      : 0;
    // Always show 2 decimal places for travel percentage
    const travelPercentageStr = travelPercentageRaw.toFixed(2) + "%";

    const mostLoadedCount = mostLoadedGroup.open_visits || 0;
    const slowestTime = slowestGroup.avg_response_time || 0;
    const fastestTime = fastestGroup.avg_resolution_time || 0;

    return {
      totalActiveVisits,
      mostLoadedGroup: mostLoadedCount === 0 ? "None" : mostLoadedGroup.group_name,
      mostLoadedCount,
      mostLoadedTooltip: mostLoadedCount === 0 ? "No active visits across any group" : undefined,
      slowestGroup: slowestTime === 0 ? "None" : slowestGroup.group_name,
      slowestTime,
      slowestTooltip: slowestTime === 0 ? "No response times recorded yet" : undefined,
      fastestGroup: fastestTime === 0 ? "None" : fastestGroup.group_name,
      fastestTime,
      fastestTooltip: fastestTime === 0 ? "No resolution times recorded yet" : undefined,
      totalHours: totalTimeSeconds,
      travelPercentageStr,
      travelTotalSeconds: totalTravelSeconds,
    };
  }, [data]);

  const cards: StatCardProps[] = [
    {
      label: "Active Visits",
      value: stats.totalActiveVisits,
      subtext: `Across ${data.length} groups`,
      trend: { value: "+12%", direction: "up" },
      calculation: "Sum of all open_visits across all groups",
    },
    {
      label: "Peak Activity Group",
      value: stats.mostLoadedGroup,
      subtext: stats.mostLoadedCount === 0 ? "—" : `${stats.mostLoadedCount} Active Visits`,
      tooltip: stats.mostLoadedTooltip,
      calculation: "Group with the maximum open_visits count",
    },
    {
      label: "Slowest Response",
      value: formatSecondsToTime(stats.slowestTime),
      subtext: stats.slowestGroup,
      tooltip: stats.slowestTooltip,
      calculation: "Group with the maximum avg_response_time (excluding zero values)",
    },
    {
      label: "Fastest Resolution",
      value: formatSecondsToTime(stats.fastestTime),
      subtext: stats.fastestGroup,
      tooltip: stats.fastestTooltip,
      calculation: "Group with the minimum avg_resolution_time (excluding zero values)",
    },
    {
      label: "Total Field Hours",
      value: formatTotalHours(stats.totalHours),
      subtext: `Travel: ${formatSecondsToTime(stats.travelTotalSeconds)} (${stats.travelPercentageStr})`,
      calculation: "Sum of all total field hours across all groups, converted to hours",
    },
    {
      label: "Travel Time",
      value: stats.travelPercentageStr,
      subtext: "of total effort",
      calculation: "(Total travel time ÷ Total time) × 100. Shows percentage of time spent on travel across all groups",
    },
  ];

  // Per-cell responsive border classes for a 2-col → 3-col → 4-col → 6-col grid
  const cellBorders = [
    "border-r border-b lg:border-b-0",
    "border-b sm:border-r lg:border-r lg:border-b-0",
    "border-r border-b sm:border-r-0 md:border-r lg:border-r lg:border-b-0",
    "border-b sm:border-r sm:border-b-0 md:border-r-0 lg:border-r",
    "border-r sm:border-r-0 md:border-r lg:border-r",
    "",
  ];

  return (
    <TooltipProvider>
      <div className="w-full rounded-lg border border-border overflow-hidden cursor-pointer">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {cards.map((card, index) => (
            <StatCell
              key={card.label}
              {...card}
              className={cn(cellBorders[index])}
            />
          ))}
        </div>
      </div>
    </TooltipProvider>
  );
}

