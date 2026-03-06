"use client";

import * as React from "react";
import {
  ClipboardList,
  CheckCircle2,
  BadgeCheck,
  Layers,
  AlertOctagon,
  AlertTriangle,
  AlertCircle,
  Circle,
  Timer,
  Clock,
  Hourglass,
  Map,
  TimerReset,
  Clock3,
  Activity,
  TrendingUp,
  TrendingDown,
  BarChart3,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  formatTimeMetric,
  formatCountMetric,
} from "@/app/(main)/core/reports/lib/field-agent-at-glance-utils";
import type { AgentAtGlanceRow } from "@/app/(main)/core/reports/types/reports";

// ============================================================================
// TYPES
// ============================================================================

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  trend?: number;
  className?: string;
  isLoading?: boolean;
}

interface FieldAgentAtGlanceStatsCardsProps {
  data: AgentAtGlanceRow | null;
  isLoading?: boolean;
}

// ============================================================================
// SKELETON LOADER COMPONENT
// ============================================================================

function SkeletonValue() {
  return (
    <div className="animate-pulse bg-muted rounded h-9 w-20"></div>
  );
}

// ============================================================================
// STAT CARD COMPONENT
// ============================================================================

function StatCard({ label, value, icon, trend, className, isLoading }: StatCardProps) {
  const showTrendUp = trend !== undefined && trend > 0;
  const showTrendDown = trend !== undefined && trend < 0;
  const trendValue = trend ? `${Math.abs(trend)}%` : "";

  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-card p-6 shadow-sm hover:shadow-md transition-shadow",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <p className="text-lg font-normal text-foreground truncate">
          {label}
        </p>
        {icon && <div className="text-muted-foreground shrink-0">{icon}</div>}
      </div>

      <div className="mt-4 flex items-end justify-between gap-2">
        <div className="min-w-0">
          {isLoading ? (
            <SkeletonValue />
          ) : (
            <p className="text-3xl font-semibold text-foreground leading-none break-words animate-in fade-in slide-in-from-bottom-1 duration-500 tracking-tight">
              {value}
            </p>
          )}
        </div>
      </div>

      {!isLoading && (showTrendUp || showTrendDown) && (
        <div className="mt-3 flex items-center gap-1 animate-in fade-in duration-500 delay-300">
          {showTrendUp && (
            <>
              <TrendingUp className="w-4 h-4 text-green-600 dark:text-green-400" />
              <span className="text-xs font-semibold text-green-600 dark:text-green-400">
                +{trendValue} last week
              </span>
            </>
          )}
          {showTrendDown && (
            <>
              <TrendingDown className="w-4 h-4 text-red-600 dark:text-red-400" />
              <span className="text-xs font-semibold text-red-600 dark:text-red-400">
                -{trendValue} last week
              </span>
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// STATS CARDS ROW
// ============================================================================

export function FieldAgentAtGlanceStatsCards({
  data,
  isLoading = false,
}: FieldAgentAtGlanceStatsCardsProps) {
  // Create cards with distinct icons
  const cards: StatCardProps[] = [
    {
      label: "Open Visits",
      value: isLoading ? "—" : formatCountMetric(data?.open_visits || 0),
      icon: <ClipboardList className="w-5 h-5" />,
      trend: 12,
      isLoading,
    },
    {
      label: "Closed Visits",
      value: isLoading ? "—" : formatCountMetric(data?.closed_visits || 0),
      icon: <CheckCircle2 className="w-5 h-5" />,
      trend: 8,
      isLoading,
    },
    {
      label: "Resolved Visits",
      value: isLoading ? "—" : formatCountMetric(data?.resolved_visits || 0),
      icon: <BadgeCheck className="w-5 h-5" />,
      trend: 15,
      isLoading,
    },
    {
      label: "Total Visits",
      value: isLoading ? "—" : formatCountMetric(data?.total_visits || 0),
      icon: <Layers className="w-5 h-5" />,
      trend: 10,
      isLoading,
    },
    {
      label: "Critical Priority Visits",
      value: isLoading ? "—" : formatCountMetric(data?.critical_priority_visits || 0),
      icon: <AlertOctagon className="w-5 h-5" />,
      trend: -5,
      isLoading,
    },
    {
      label: "High Priority Visits",
      value: isLoading ? "—" : formatCountMetric(data?.high_priority_visits || 0),
      icon: <AlertTriangle className="w-5 h-5" />,
      trend: 3,
      isLoading,
    },
    {
      label: "Medium Priority Visits",
      value: isLoading ? "—" : formatCountMetric(data?.medium_priority_visits || 0),
      icon: <AlertCircle className="w-5 h-5" />,
      trend: 2,
      isLoading,
    },
    {
      label: "Low Priority Visits",
      value: isLoading ? "—" : formatCountMetric(data?.low_priority_visits || 0),
      icon: <Circle className="w-5 h-5" />,
      trend: 7,
      isLoading,
    },
    {
      label: "Min. Response Time (hh:mm)",
      value: isLoading ? "—" : formatTimeMetric(data?.min_response_time || 0),
      icon: <Timer className="w-5 h-5" />,
      trend: -8,
      isLoading,
    },
    {
      label: "Avg. Response Time (hh:mm)",
      value: isLoading ? "—" : formatTimeMetric(data?.avg_response_time || 0),
      icon: <Clock className="w-5 h-5" />,
      trend: -5,
      isLoading,
    },
    {
      label: "Max. Response Time (hh:mm)",
      value: isLoading ? "—" : formatTimeMetric(data?.max_response_time || 0),
      icon: <Hourglass className="w-5 h-5" />,
      trend: -10,
      isLoading,
    },
    {
      label: "Total Travel Time (hh:mm)",
      value: isLoading ? "—" : formatTimeMetric(data?.total_travel_time || 0),
      icon: <Map className="w-5 h-5" />,
      trend: 4,
      isLoading,
    },
    {
      label: "Min. Resolution Time (hh:mm)",
      value: isLoading ? "—" : formatTimeMetric(data?.min_resolution_time || 0),
      icon: <TimerReset className="w-5 h-5" />,
      trend: -6,
      isLoading,
    },
    {
      label: "Avg. Resolution Time (hh:mm)",
      value: isLoading ? "—" : formatTimeMetric(data?.avg_resolution_time || 0),
      icon: <Clock3 className="w-5 h-5" />,
      trend: -3,
      isLoading,
    },
    {
      label: "Max. Resolution Time (hh:mm)",
      value: isLoading ? "—" : formatTimeMetric(data?.max_resolution_time || 0),
      icon: <Activity className="w-5 h-5" />,
      trend: -12,
      isLoading,
    },
    {
      label: "Total Time (hh:mm)",
      value: isLoading ? "—" : formatTimeMetric(data?.total_time || 0),
      icon: <Clock className="w-5 h-5" />,
      trend: 5,
      isLoading,
    },
  ];

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </div>
    </div>
  );
}
