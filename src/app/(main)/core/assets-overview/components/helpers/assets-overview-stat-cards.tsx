"use client";

import { MoreHorizontal, ArrowUpRight } from "lucide-react";
import { Bar, BarChart } from "recharts";
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
    CardDescription,
} from "@/components/ui/card";
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from "@/components/ui/chart";
import { sparklineChartConfig } from "../../lib/assets-overview-data";
import type { StatCardData } from "../../types/assets-overview";

const sparklineChartConfigFull = {
    ...sparklineChartConfig,
    ghost: {
        label: "Value",
        color: "var(--chart-1)",
    },
} as const;

interface AssetsOverviewStatCardsProps {
    cards: StatCardData[];
}

export function AssetsOverviewStatCards({ cards }: AssetsOverviewStatCardsProps) {
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {cards.map((card) => (
                <StatCard key={card.title} card={card} />
            ))}
        </div>
    );
}

function StatCard({ card }: { card: StatCardData }) {
    // Alternate filled / unfilled bars
    const sparkData = card.sparklineData.map((v, i) => ({
        idx: i,
        filled: i % 2 === 0 ? v : 0,
        ghost: i % 2 !== 0 ? v : 0,
    }));

    return (
        <Card className="overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 px-4 pt-3 pb-0">
                <div className="min-w-0">
                    <CardDescription className="text-[10px] leading-tight truncate">{card.subtitle}</CardDescription>
                    <CardTitle className="text-xs font-medium leading-tight truncate">{card.title}</CardTitle>
                </div>
                <button className="shrink-0 text-muted-foreground hover:text-foreground transition-colors">
                    <MoreHorizontal className="h-3.5 w-3.5" />
                </button>
            </CardHeader>
            <CardContent className="flex items-end justify-between gap-2 px-4 py-2">
                <span className="text-xl font-bold tabular-nums leading-none">
                    {card.value.toLocaleString()}
                </span>
                <ChartContainer config={sparklineChartConfigFull} className="h-10 w-20 shrink-0">
                    <BarChart data={sparkData} barSize={3}>
                        <ChartTooltip
                            cursor={false}
                            content={<ChartTooltipContent hideLabel />}
                        />
                        <Bar
                            dataKey="filled"
                            stackId="a"
                            fill="var(--color-value)"
                            radius={[2, 2, 0, 0]}
                        />
                        <Bar
                            dataKey="ghost"
                            stackId="a"
                            fill="var(--color-value)"
                            fillOpacity={0.2}
                            radius={[2, 2, 0, 0]}
                        />
                    </BarChart>
                </ChartContainer>
            </CardContent>
            <CardFooter className="flex items-center justify-between px-4 pt-0 pb-3">
                <button className="flex items-center gap-1 text-[10px] text-muted-foreground hover:text-foreground transition-colors">
                    View More <ArrowUpRight className="h-2.5 w-2.5" />
                </button>
                <span
                    className={`text-[10px] font-medium ${
                        card.changeType === "positive"
                            ? "text-green-500"
                            : "text-red-500"
                    }`}
                >
                    {card.change}
                </span>
            </CardFooter>
        </Card>
    );
}
