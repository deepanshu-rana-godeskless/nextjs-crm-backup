"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from "recharts";
import { Package, AlertCircle, Users, Box, MoreHorizontal, ArrowUpRight } from "lucide-react";
import { DateRange } from "react-day-picker";
import { differenceInDays } from "date-fns";

interface StatCardData {
  id: number;
  title: string;
  metaDescription: string;
  icon: React.ReactNode;
  baseCount: number;
}

const STAT_CARDS_CONFIG: StatCardData[] = [
  {
    id: 1,
    title: "Total Active Assets",
    metaDescription: "Assets in the Field",
    icon: <Package className="w-5 h-5" />,
    baseCount: 2458,
  },
  {
    id: 2,
    title: "Total Idle Inventory",
    metaDescription: "Awaiting Deployment",
    icon: <Box className="w-5 h-5" />,
    baseCount: 847,
  },
  {
    id: 3,
    title: "Low Stock Alert",
    metaDescription: "Products Below Threshold",
    icon: <AlertCircle className="w-5 h-5" />,
    baseCount: 156,
  },
  {
    id: 4,
    title: "Customers With Active Assets",
    metaDescription: "Active Accounts",
    icon: <Users className="w-5 h-5" />,
    baseCount: 742,
  },
];

interface AssetsStatCardsProps {
  activeTab: string;
  dateRange?: DateRange;
}

// Generate hardcoded counts based on tab and date range
function getAdjustedCount(
  baseCount: number,
  activeTab: string,
  dateRange?: DateRange
): number {
  let multiplier = 1;

  // Tab-based multiplier
  if (activeTab === "consumable") {
    multiplier = 0.6;
  } else if (activeTab === "hardware") {
    multiplier = 0.85;
  }

  // Date range based adjustment (fewer days = fewer items)
  let dateMultiplier = 1;
  if (dateRange?.from && dateRange?.to) {
    const days = differenceInDays(dateRange.to, dateRange.from);
    if (days <= 7) {
      dateMultiplier = 0.7;
    } else if (days <= 30) {
      dateMultiplier = 0.85;
    }
  }

  return Math.floor(baseCount * multiplier * dateMultiplier);
}

// Chart data for each card - only 1-2 bars filled, rest empty
const getChartData = (cardId: number) => {
  const chartDataMap: Record<number, Array<{ name: string; value: number }>> = {
    1: [
      { name: "", value: 0 },
      { name: "", value: 45 },
      { name: "", value: 0 },
      { name: "", value: 0 },
    ],
    2: [
      { name: "", value: 0 },
      { name: "", value: 0 },
      { name: "", value: 38 },
      { name: "", value: 52 },
    ],
    3: [
      { name: "", value: 0 },
      { name: "", value: 0 },
      { name: "", value: 0 },
      { name: "", value: 41 },
    ],
    4: [
      { name: "", value: 35 },
      { name: "", value: 0 },
      { name: "", value: 48 },
      { name: "", value: 0 },
    ],
  };
  return chartDataMap[cardId] || chartDataMap[1];
};

function StatCard({
  cardData,
  activeTab,
  dateRange,
}: {
  cardData: StatCardData;
  activeTab: string;
  dateRange?: DateRange;
}) {
  const count = getAdjustedCount(cardData.baseCount, activeTab, dateRange);

  return (
    <Card className="flex flex-col gap-2 min-h-[70px] hover:shadow-md transition-shadow py-2">
      {/* Header Row - Icon + Title + Ellipsis */}
      <CardHeader className="pb-2 pt-2 px-3 flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="text-muted-foreground">{cardData.icon}</div>
          <p className="text-xs font-medium text-muted-foreground">{cardData.title}</p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0 hover:bg-muted"
        >
          <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
        </Button>
      </CardHeader>

      <CardContent className="flex-1 px-3 py-1 grid grid-cols-2 gap-2">
        {/* Top-Left: Meta Description */}
        <p className="text-[11px] text-muted-foreground col-span-1">{cardData.metaDescription}</p>

        {/* Top-Right: Bars (spans 2 rows) */}
        <div className="w-full h-full row-span-2 flex items-center justify-end">
          <div className="w-16 h-14">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={getChartData(cardData.id)}>
                <XAxis dataKey="name" hide />
                <YAxis hide />
                <Bar
                  dataKey="value"
                  fill="#5D3FD3"
                  radius={[4, 4, 4, 4]}
                  isAnimationActive={false}
                  maxBarSize={6}
                  background={{ fill: "#e5e7eb", radius: 4 }}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bottom-Left: Count */}
        <p className="text-lg font-bold text-foreground col-span-1">{count}</p>

        {/* Separator spanning both columns */}
        <div className="col-span-2">
          <Separator className="my-0.5" />
        </div>

        {/* Bottom Row - View More + Arrow */}
        <div className="col-span-2 flex items-center justify-between">
          <button className="text-xs font-medium text-muted-foreground hover:text-foreground">
            View More
          </button>
          <ArrowUpRight className="w-3.5 h-3.5 text-muted-foreground rotate-45" />
        </div>
      </CardContent>
    </Card>
  );
}

export function AssetsStatCards({
  activeTab = "all",
  dateRange,
}: AssetsStatCardsProps) {
  return (
    <div className="grid grid-cols-2 gap-2 h-full">
      {STAT_CARDS_CONFIG.map((cardData) => (
        <StatCard
          key={cardData.id}
          cardData={cardData}
          activeTab={activeTab}
          dateRange={dateRange}
        />
      ))}
    </div>
  );
}