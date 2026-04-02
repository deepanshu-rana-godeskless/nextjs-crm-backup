"use client";

import { useMemo, useState } from "react";
import { subDays, addDays, format } from "date-fns";
import type { DateRange } from "react-day-picker";
import type { AssetTab } from "../../types/assets-overview";
import { getStatCards, getLifecycleData } from "../../lib/assets-overview-data";
import {
    AssetsOverviewTabs,
    AssetsOverviewStatCards,
    AssetsOverviewLifecycleChart,
    AssetsOverviewMapCard,
    AssetsOverviewInventoryTable,
} from "../helpers";

const DEFAULT_FROM = subDays(new Date(), 7);
const DEFAULT_TO = addDays(new Date(), 7);

export function AssetsOverviewView() {
    const [activeTab, setActiveTab] = useState<AssetTab>("all");
    const [dateRange, setDateRange] = useState<DateRange | undefined>({
        from: DEFAULT_FROM,
        to: DEFAULT_TO,
    });

    const dateFrom = dateRange?.from
        ? format(dateRange.from, "yyyy-MM-dd")
        : format(DEFAULT_FROM, "yyyy-MM-dd");
    const dateTo = dateRange?.to
        ? format(dateRange.to, "yyyy-MM-dd")
        : format(DEFAULT_TO, "yyyy-MM-dd");

    const statCards = useMemo(
        () => getStatCards(dateFrom, dateTo),
        [dateFrom, dateTo]
    );
    const lifecycleData = useMemo(
        () => getLifecycleData(dateFrom, dateTo),
        [dateFrom, dateTo]
    );

    const handleDateChange = (from: string, to: string) => {
        setDateRange({
            from: new Date(from),
            to: new Date(to),
        });
    };

    return (
        <div className="flex flex-col gap-6">
            {/* 1 — Tabs + Date Picker */}
            <AssetsOverviewTabs
                activeTab={activeTab}
                onTabChange={setActiveTab}
                dateRange={dateRange}
                onDateChange={handleDateChange}
            />

            {/* 2 — Stats / Chart / Map row */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12">
                {/* Left: 2×2 stat cards */}
                <div className="md:col-span-2 lg:col-span-5">
                    <AssetsOverviewStatCards cards={statCards} />
                </div>

                {/* Center: Lifecycle trend chart */}
                <div className="md:col-span-1 lg:col-span-3">
                    <AssetsOverviewLifecycleChart data={lifecycleData} />
                </div>

                {/* Right: Inventory map */}
                <div className="md:col-span-1 lg:col-span-4 min-h-[270px] lg:min-h-0">
                    <AssetsOverviewMapCard />
                </div>
            </div>

            {/* 3 — Asset Inventory Table */}
            <AssetsOverviewInventoryTable activeTab={activeTab} />
        </div>
    );
}