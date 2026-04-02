"use client";

import { Layers, Recycle, Boxes } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DatePickerWithRange } from "@/app/(main)/core/calendar/components/helpers/date-picker-with-range";
import type { AssetTab } from "../../types/assets-overview";
import type { DateRange } from "react-day-picker";

interface AssetsOverviewTabsProps {
    activeTab: AssetTab;
    onTabChange: (tab: AssetTab) => void;
    dateRange: DateRange | undefined;
    onDateChange: (from: string, to: string) => void;
}

export function AssetsOverviewTabs({
    activeTab,
    onTabChange,
    dateRange,
    onDateChange,
}: AssetsOverviewTabsProps) {
    return (
        <div className="flex items-center justify-between gap-4">
            {/* View tabs – scrollable on tiny screens */}
            <div className="overflow-x-auto whitespace-nowrap">
                <Tabs
                    value={activeTab}
                    onValueChange={(v) => onTabChange(v as AssetTab)}
                >
                    <TabsList className="inline-flex h-9 items-center justify-start rounded-md bg-muted p-1 text-muted-foreground">
                        <TabsTrigger
                            value="all"
                            className="flex items-center gap-1 data-[state=active]:bg-background data-[state=active]:text-foreground"
                        >
                            <Layers className="w-4 h-4" /> All Assets
                        </TabsTrigger>
                        <TabsTrigger
                            value="consumables"
                            className="flex items-center gap-1 data-[state=active]:bg-background data-[state=active]:text-foreground"
                        >
                            <Recycle className="w-4 h-4" /> Consumables
                        </TabsTrigger>
                        <TabsTrigger
                            value="hardware"
                            className="flex items-center gap-1 data-[state=active]:bg-background data-[state=active]:text-foreground"
                        >
                            <Boxes className="w-4 h-4" /> Hardware
                        </TabsTrigger>
                    </TabsList>
                </Tabs>
            </div>

            {/* Date picker – right aligned */}
            <DatePickerWithRange
                value={dateRange}
                onDateChange={onDateChange}
            />
        </div>
    );
}
