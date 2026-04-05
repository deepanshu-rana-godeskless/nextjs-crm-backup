"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { TrendingUp } from "lucide-react";

export type TrendPoint = {
  label: string;
  from: string;
  to: string;
  idle: number;
  active: number;
  maintenance: number;
};

interface AssetsLifecycleTrendProps {
  data?: TrendPoint[];
}

const chartConfig = {
  active: {
    label: "Active",
    color: "#3B82F6",
  },
  idle: {
    label: "Idle",
    color: "#8B5CF6",
  },
  maintenance: {
    label: "Maintenance",
    color: "#10B981",
  },
};

// Format large numbers like 1.2k, 200, etc
const formatNumber = (value: number): string => {
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}k`;
  }
  return value.toString();
};

// Default sample data for demo
const SAMPLE_DATA: TrendPoint[] = [
  {
    label: "Mar 28–31",
    from: "28-03-2026",
    to: "31-03-2026",
    active: 245,
    idle: 65,
    maintenance: 12,
  },
  {
    label: "Apr 1–4",
    from: "01-04-2026",
    to: "04-04-2026",
    active: 198,
    idle: 62,
    maintenance: 9,
  },
  {
    label: "Apr 5–8",
    from: "05-04-2026",
    to: "08-04-2026",
    active: 312,
    idle: 78,
    maintenance: 15,
  },
  {
    label: "Apr 9–12",
    from: "09-04-2026",
    to: "12-04-2026",
    active: 287,
    idle: 55,
    maintenance: 8,
  },
  {
    label: "Apr 13–16",
    from: "13-04-2026",
    to: "16-04-2026",
    active: 401,
    idle: 98,
    maintenance: 22,
  },
];

export function AssetsLifecycleTrend({ data = SAMPLE_DATA }: AssetsLifecycleTrendProps) {
  const hasData = data && data.length > 0;

  return (
    <Card className="flex flex-col h-full min-h-[160px] py-2">
      {/* Header */}
      <CardHeader className="pb-2 pt-2 px-4 flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-muted-foreground" />
          <p className="text-sm font-semibold">Asset Lifecycle Trend</p>
        </div>
      </CardHeader>

      {/* Content */}
      <CardContent className="flex-1 px-2 py-1 flex flex-col gap-0">
        {!hasData ? (
          <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
            No trend data available
          </div>
        ) : (
          <>
            <ChartContainer config={chartConfig} className="h-[260px] w-full flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={data}
                  margin={{ top: 5, right: 15, left: -10, bottom: 25 }}
                >
                <defs>
                  <linearGradient id="colorActive" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorIdle" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorMaintenance" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid strokeDasharray="0" stroke="transparent" vertical={false} />

                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tick={false}
                  height={0}
                />

                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={formatNumber}
                  width={40}
                  tick={{ fontSize: 12, fill: "#6b7280" }}
                />

                <Tooltip
                  content={<ChartTooltipContent />}
                  cursor={{ stroke: "#e5e7eb", strokeDasharray: "5 5" }}
                />

                <Area
                  type="linear"
                  dataKey="active"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorActive)"
                  dot={false}
                  activeDot={{ r: 5, strokeWidth: 2 }}
                  isAnimationActive={false}
                />

                <Area
                  type="linear"
                  dataKey="idle"
                  stroke="#8B5CF6"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorIdle)"
                  dot={false}
                  activeDot={{ r: 5, strokeWidth: 2 }}
                  isAnimationActive={false}
                />

                <Area
                  type="linear"
                  dataKey="maintenance"
                  stroke="#10B981"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorMaintenance)"
                  dot={false}
                  activeDot={{ r: 5, strokeWidth: 2 }}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
            </ChartContainer>

            <Separator className="my-2" />

            {/* Custom Legend - Responsive */}
            <div className="flex flex-wrap items-center justify-center gap-3 lg:gap-6 text-sm py-2">
              <div className="flex items-center gap-2">
                <div className="w-3 h-0.5 bg-blue-500"></div>
                <span className="text-muted-foreground text-xs lg:text-sm">Active</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-0.5 bg-purple-500"></div>
                <span className="text-muted-foreground text-xs lg:text-sm">Idle</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-0.5 bg-green-500"></div>
                <span className="text-muted-foreground text-xs lg:text-sm">Maintenance</span>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
