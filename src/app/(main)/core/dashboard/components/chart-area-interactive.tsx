"use client";
import * as React from "react";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useIsMobile } from "@/hooks/use-mobile";
import { authUtils } from "@/lib/auth-utils";
import { defaultDashboardServices } from "../services";
import { calculateDateRange, getTimezoneFromCookie, transformApiDataToChartData, fillMissingDates } from "../lib/chart-utils";
import type { ChartDataPoint, DateRangeType } from "../types/dashboard";
import { toast } from "sonner";

export const description = "An interactive area chart showing service request volume";

const chartConfig = {
  requests: {
    label: "Service Request Volume",
  },
  tickets: {
    label: "Tickets",
    color: "var(--chart-1)",
  },
  visits: {
    label: "Visits",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

export function ChartAreaInteractive() {
  const isMobile = useIsMobile();
  const [timeRange, setTimeRange] = React.useState<DateRangeType>("90d");
  const [displayedTimeRange, setDisplayedTimeRange] = React.useState<DateRangeType>("90d");
  const [chartData, setChartData] = React.useState<ChartDataPoint[]>([]);
  const [isPending, setIsPending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Set mobile default on first render
  React.useEffect(() => {
    if (isMobile) {
      setTimeRange("7d");
      setDisplayedTimeRange("7d");
    }
  }, [isMobile]);

  // Fetch chart data when time range changes
  React.useEffect(() => {
    const fetchChartData = async () => {
      try {
        setIsPending(true);
        setError(null);

        const token = authUtils.getToken();
        if (!token) {
          setError("Authentication token missing");
          return;
        }

        // Calculate date range
        const dateRange = calculateDateRange(timeRange);

        // Get timezone from cookie
        const timezone = getTimezoneFromCookie();

        // Fetch data from API
        const response = await defaultDashboardServices.getTicketsVisitsCount(token, {
          from_date: dateRange.fromDate,
          to_date: dateRange.toDate,
          time_zone: timezone,
        });

        if (!response.status || !response.data) {
          throw new Error(response.error?.message || "Failed to fetch chart data");
        }

        // Transform API data to chart format
        const transformedData = transformApiDataToChartData(response.data);

        // Fill missing dates with zero values
        const filledData = fillMissingDates(
          transformedData,
          dateRange.fromDate,
          dateRange.toDate
        );

        // Update chart data and displayed time range only on successful fetch
        setChartData(filledData);
        setDisplayedTimeRange(timeRange);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Failed to load chart data";
        setError(errorMessage);
        console.error("Chart data fetch error:", err);
        toast.error(errorMessage);
      } finally {
        setIsPending(false);
      }
    };

    fetchChartData();
  }, [timeRange]);

  // Get display text for current time range
  const getTimeRangeLabel = () => {
    const labels: Record<DateRangeType, string> = {
      "7d": "Last 7 days",
      "30d": "Last 30 days",
      "90d": "Last 3 months",
    };
    return labels[timeRange];
  };

  return (
    <Card className="@container/card">
      <CardHeader>
        <CardTitle>Service Request Volume</CardTitle>
        <CardDescription>
          <span className="hidden @[540px]/card:block">
            {getTimeRangeLabel()}
          </span>
          <span className="@[540px]/card:hidden">
            {getTimeRangeLabel()}
          </span>
        </CardDescription>
        <CardAction>
          <ToggleGroup
            type="single"
            value={timeRange}
            onValueChange={(value) => value && setTimeRange(value as DateRangeType)}
            variant="outline"
            className="hidden *:data-[slot=toggle-group-item]:!px-4 @[767px]/card:flex"
            disabled={isPending}
          >
            <ToggleGroupItem value="90d">Last 3 months</ToggleGroupItem>
            <ToggleGroupItem value="30d">Last 30 days</ToggleGroupItem>
            <ToggleGroupItem value="7d">Last 7 days</ToggleGroupItem>
          </ToggleGroup>
          <Select
            value={timeRange}
            onValueChange={(value) => setTimeRange(value as DateRangeType)}
            disabled={isPending}
          >
            <SelectTrigger
              className="flex w-40 **:data-[slot=select-value]:block **:data-[slot=select-value]:truncate @[767px]/card:hidden"
              size="sm"
              aria-label="Select a value"
            >
              <SelectValue placeholder="Last 3 months" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="90d" className="rounded-lg">
                Last 3 months
              </SelectItem>
              <SelectItem value="30d" className="rounded-lg">
                Last 30 days
              </SelectItem>
              <SelectItem value="7d" className="rounded-lg">
                Last 7 days
              </SelectItem>
            </SelectContent>
          </Select>
        </CardAction>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        {error ? (
          <div className="flex items-center justify-center h-[250px] text-destructive text-sm">
            {error}
          </div>
        ) : chartData.length === 0 ? (
          <div className="flex items-center justify-center h-[250px] text-muted-foreground">
            <span>No data available for this period</span>
          </div>
        ) : (
          <ChartContainer config={chartConfig} className="aspect-auto h-[250px] w-full">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="fillTickets" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-tickets)" stopOpacity={1.0} />
                  <stop offset="95%" stopColor="var(--color-tickets)" stopOpacity={0.1} />
                </linearGradient>
                <linearGradient id="fillVisits" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-visits)" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="var(--color-visits)" stopOpacity={0.1} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="displayDate"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={32}
              />
              <ChartTooltip
                cursor={false}
                defaultIndex={isMobile ? -1 : Math.floor(chartData.length / 2)}
                content={
                  <ChartTooltipContent
                    labelFormatter={(value) => value}
                    indicator="dot"
                  />
                }
              />
              <Area
                dataKey="visits"
                type="natural"
                fill="url(#fillVisits)"
                stroke="var(--color-visits)"
                stackId="a"
              />
              <Area
                dataKey="tickets"
                type="natural"
                fill="url(#fillTickets)"
                stroke="var(--color-tickets)"
                stackId="a"
              />
            </AreaChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
