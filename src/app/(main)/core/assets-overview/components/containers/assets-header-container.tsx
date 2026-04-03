"use client";

import { DateRange } from "react-day-picker";
import { AssetsTabs } from "../helpers/assets-tabs";
import { DatePickerWithRange } from "../helpers/date-picker-with-range";

interface AssetsHeaderContainerProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  dateRange: DateRange | undefined;
  onDateChange: (from: string, to: string) => void;
}

export function AssetsHeaderContainer({
  activeTab,
  onTabChange,
  dateRange,
  onDateChange,
}: AssetsHeaderContainerProps) {
  return (
    <div className="flex flex-col gap-3 sm:gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
      {/* Left: Tabs */}
      <AssetsTabs value={activeTab} onChange={onTabChange} />

      {/* Right: DatePicker */}
      <DatePickerWithRange value={dateRange} onDateChange={onDateChange} />
    </div>
  );
}
