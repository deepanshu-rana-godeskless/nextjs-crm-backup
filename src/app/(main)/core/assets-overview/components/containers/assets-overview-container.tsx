"use client";

import * as React from "react";
import { DateRange } from "react-day-picker";
import { AssetsStatCards } from "../helpers/assets-stat-cards";
import { AssetsLifecycleTrend } from "../helpers/assets-lifecycle-trend";
import { AssetsInventoryMap } from "../helpers/assets-inventory-map";
import {
  AssetsInventoryTable,
  AssetsInventoryTableHandle,
} from "../helpers/assets-inventory-table";

interface AssetsOverviewContainerProps {
  activeTab: string;
  dateRange: DateRange | undefined;
}

export function AssetsOverviewContainer({
  activeTab,
  dateRange,
}: AssetsOverviewContainerProps) {
  const tableRef = React.useRef<AssetsInventoryTableHandle>(null);
  const tableWrapperRef = React.useRef<HTMLDivElement>(null);

  const handleViewLocationInventory = React.useCallback(
    (inventoryLocationId: string) => {
      tableRef.current?.navigateToLocation(inventoryLocationId);
      // Small delay to allow tab switch to render, then scroll
      setTimeout(() => {
        tableWrapperRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);
    },
    []
  );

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
          <AssetsInventoryMap
            onViewLocationInventory={handleViewLocationInventory}
          />
        </div>
      </div>

      {/* Row 2: Inventory Table */}
      <div ref={tableWrapperRef}>
        <AssetsInventoryTable ref={tableRef} />
      </div>
    </div>
  );
}
