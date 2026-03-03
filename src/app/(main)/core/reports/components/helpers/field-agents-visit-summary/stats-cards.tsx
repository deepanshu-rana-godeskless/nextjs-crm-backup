"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown } from "lucide-react";

// ============================================================================
// TYPES
// ============================================================================

interface StatCardProps {
  label: string;
  value: string | number;
  trend?: {
    value: string;
    direction: "up" | "down" | "neutral";
  };
  className?: string;
}

interface StatsCardsProps {
  /** To be wired with live API data in future */
  totalVisits?: number;
  openVisits?: number;
  avgResponseTime?: string;
  mostActiveAgent?: string;
  slowestRespondingAgent?: string;
  travelTime?: string;
}

// ============================================================================
// SINGLE STAT CELL
// ============================================================================

function StatCell({ label, value, trend, className }: StatCardProps) {
  return (
    <div
      className={cn(
        "flex flex-col justify-center gap-1 px-4 py-3 min-w-0",
        className
      )}
    >
      <p className="text-sm text-muted-foreground font-medium truncate">{label}</p>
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
    </div>
  );
}

// ============================================================================
// STATS CARDS ROW
// ============================================================================

export function StatsCards({
  totalVisits = 142,
  openVisits = 38,
  avgResponseTime = "02:14",
  mostActiveAgent = "stephan prakash",
  slowestRespondingAgent = "Tinna Martin",
  travelTime = "18:30",
}: StatsCardsProps) {
  const stats: StatCardProps[] = [
    {
      label: "Total Visits",
      value: totalVisits,
      trend: { value: "+12%", direction: "up" },
    },
    {
      label: "Open Visits",
      value: openVisits,
      trend: { value: "+5%", direction: "up" },
    },
    {
      label: "Avg Response Time",
      value: avgResponseTime,
      trend: { value: "-8%", direction: "down" },
    },
    {
      label: "Travel Time",
      value: travelTime,
      trend: { value: "+3%", direction: "up" },
    },
      {
      label: "Most Active Agent",
      value: mostActiveAgent,
    },
    {
      label: "Slowest Responding Agent",
      value: slowestRespondingAgent,
    },
  ];

  // Per-cell responsive border classes for a 2-col → 3-col → 4-col → 6-col grid
  // Mobile (2-col): border-r on left column (even index), border-b except last row (index < 4)
  // sm (3-col):    border-r except last in row (index%3!==2), border-b only first row (index<3)
  // md (4-col):    border-r except last in row (index%4!==3), border-b only first row (index<4)
  // lg (6-col):    border-r except last cell (index!==5), no border-b
  const cellBorders = [
    "border-r border-b lg:border-b-0",
    "border-b sm:border-r lg:border-r lg:border-b-0",
    "border-r border-b sm:border-r-0 md:border-r lg:border-r lg:border-b-0",
    "border-b sm:border-r sm:border-b-0 md:border-r-0 lg:border-r",
    "border-r sm:border-r-0 md:border-r lg:border-r",
    "",
  ];

  return (
    <div className="w-full rounded-lg border border-border overflow-hidden">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {stats.map((stat, index) => (
          <StatCell
            key={stat.label}
            {...stat}
            className={cn(cellBorders[index])}
          />
        ))}
      </div>
    </div>
  );
}
