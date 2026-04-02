"use client";

import { TrendingUp } from "lucide-react";
import { CartesianGrid, Line, LineChart, XAxis, YAxis, Area, AreaChart } from "recharts";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from "@/components/ui/chart";
import { lifecycleChartConfig } from "../../lib/assets-overview-data";
import type { AssetLifecycleDataPoint } from "../../types/assets-overview";

interface AssetsOverviewLifecycleChartProps {
    data: AssetLifecycleDataPoint[];
}

export function AssetsOverviewLifecycleChart({
    data,
}: AssetsOverviewLifecycleChartProps) {
    return (
        <Card className="flex flex-col h-full">
            <CardHeader className="pb-1 pt-3">
                <CardTitle className="text-sm">Asset Lifecycle Trend</CardTitle>
                <CardDescription className="text-xs">January – December 2025</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 pb-0 px-0">
                <ChartContainer config={lifecycleChartConfig} className="h-full w-full min-h-[120px]">
                    <AreaChart
                        accessibilityLayer
                        data={data}
                        margin={{ left: 30, right: 12, top: 8 }}
                    >
                        <defs>
                            <linearGradient id="colorIdle" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.2} />
                                <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="colorActive" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#c4b5fd" stopOpacity={0.2} />
                                <stop offset="95%" stopColor="#c4b5fd" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="colorMaintenance" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#22c55e" stopOpacity={0.2} />
                                <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid vertical={false} strokeDasharray="3 3" />
                        <YAxis
                            tickLine={false}
                            axisLine={false}
                            tickMargin={8}
                            width={30}
                        />
                        <ChartTooltip
                            cursor={false}
                            content={<ChartTooltipContent />}
                        />
                        <Area
                            type="linear"
                            dataKey="idle"
                            stroke="#60a5fa"
                            fill="url(#colorIdle)"
                            strokeWidth={2.5}
                            isAnimationActive={false}
                        />
                        <Area
                            type="linear"
                            dataKey="active"
                            stroke="#c4b5fd"
                            fill="url(#colorActive)"
                            strokeWidth={2.5}
                            isAnimationActive={false}
                        />
                        <Area
                            type="linear"
                            dataKey="maintenance"
                            stroke="#22c55e"
                            fill="url(#colorMaintenance)"
                            strokeWidth={2.5}
                            isAnimationActive={false}
                        />
                    </AreaChart>
                </ChartContainer>
            </CardContent>
            <CardFooter className="pt-2 pb-3">
                <div className="flex w-full items-start gap-2 text-xs">
                    <div className="grid gap-1">
                        <div className="flex items-center gap-1.5 leading-none font-medium">
                            Active assets trending up by 8.4% this quarter{" "}
                            <TrendingUp className="h-3.5 w-3.5" />
                        </div>
                        <div className="flex items-center gap-1.5 leading-none text-muted-foreground">
                            Showing asset lifecycle status for the last 12 months
                        </div>
                    </div>
                </div>
            </CardFooter>
        </Card>
    );
}
