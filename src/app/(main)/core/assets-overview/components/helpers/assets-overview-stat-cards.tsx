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
    const sparkData = card.sparklineData.map((v, i) => ({ idx: i, value: v }));

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1">
                <div>
                    <CardDescription className="text-xs">{card.subtitle}</CardDescription>
                    <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
                </div>
                <button className="text-muted-foreground hover:text-foreground transition-colors">
                    <MoreHorizontal className="h-4 w-4" />
                </button>
            </CardHeader>
            <CardContent className="flex items-end justify-between gap-4 pb-2">
                <span className="text-2xl font-bold tabular-nums">
                    {card.value.toLocaleString()}
                </span>
                <ChartContainer config={sparklineChartConfig} className="h-12 w-24">
                    <BarChart data={sparkData} barSize={6}>
                        <ChartTooltip
                            cursor={false}
                            content={<ChartTooltipContent hideLabel />}
                        />
                        <Bar
                            dataKey="value"
                            fill="var(--color-value)"
                            radius={[3, 3, 0, 0]}
                        />
                    </BarChart>
                </ChartContainer>
            </CardContent>
            <CardFooter className="flex items-center justify-between pt-0">
                <button className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
                    View More <ArrowUpRight className="h-3 w-3" />
                </button>
                <span
                    className={`text-xs font-medium ${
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
