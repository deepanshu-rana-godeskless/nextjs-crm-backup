"use client";

import { TrendingUp } from "lucide-react";
import { CartesianGrid, Line, LineChart, XAxis } from "recharts";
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
            <CardContent className="flex-1 pb-0">
                <ChartContainer config={lifecycleChartConfig} className="h-full w-full min-h-[120px]">
                    <LineChart
                        accessibilityLayer
                        data={data}
                        margin={{ left: 12, right: 12 }}
                    >
                        <CartesianGrid vertical={false} />
                        <XAxis
                            dataKey="month"
                            tickLine={false}
                            axisLine={false}
                            tickMargin={8}
                            tickFormatter={(value) => value.slice(0, 3)}
                        />
                        <ChartTooltip
                            cursor={false}
                            content={<ChartTooltipContent />}
                        />
                        <Line
                            dataKey="idle"
                            type="monotone"
                            stroke="var(--color-idle)"
                            strokeWidth={2}
                            dot={false}
                        />
                        <Line
                            dataKey="active"
                            type="monotone"
                            stroke="var(--color-active)"
                            strokeWidth={2}
                            dot={false}
                        />
                        <Line
                            dataKey="maintenance"
                            type="monotone"
                            stroke="var(--color-maintenance)"
                            strokeWidth={2}
                            dot={false}
                        />
                    </LineChart>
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
