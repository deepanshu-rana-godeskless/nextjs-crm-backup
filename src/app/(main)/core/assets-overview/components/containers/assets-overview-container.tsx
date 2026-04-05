"use client";

import { DateRange } from "react-day-picker";
import { AssetsStatCards } from "../helpers/assets-stat-cards";
import { AssetsLifecycleTrend } from "../helpers/assets-lifecycle-trend";
import { AssetsInventoryMap } from "../helpers/assets-inventory-map";
import { AssetsInventoryTable } from "../helpers/assets-inventory-table";

interface AssetsOverviewContainerProps {
  activeTab: string;
  dateRange: DateRange | undefined;
}

export function AssetsOverviewContainer({
  activeTab,
  dateRange,
}: AssetsOverviewContainerProps) {
  return (
    <div className="flex flex-col gap-4">
      {/* Row 1: Stat Cards + Alerts & Notifications + Inventory Map */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-12 lg:min-h-[160px] lg:max-h-[420px]">
        {/* Left: Stat Cards (6 cols) - 2x2 grid */}
        <div className="md:col-span-2 lg:col-span-6 flex flex-col h-full">
          <AssetsStatCards activeTab={activeTab} dateRange={dateRange} />
        </div>

        {/* Middle: Alerts & Notifications (3 cols) */}
        <div className="md:col-span-1 lg:col-span-3 flex flex-col h-full">
          <AssetsLifecycleTrend />
        </div>

        {/* Right: Inventory Map View (3 cols) */}
        <div className="md:col-span-1 lg:col-span-3 flex flex-col h-full">
          <AssetsInventoryMap />
        </div>
      </div>

      {/* Row 2: Inventory Table */}
      <AssetsInventoryTable />
    </div>
  );
}
