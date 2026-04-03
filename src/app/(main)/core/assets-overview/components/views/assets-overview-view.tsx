"use client";

import { DateRange } from "react-day-picker";
import { AssetsHeaderContainer } from "../containers/assets-header-container";
import { AssetsOverviewContainer } from "../containers/assets-overview-container";

interface AssetsOverviewViewProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  dateRange: DateRange | undefined;
  onDateChange: (from: string, to: string) => void;
}

export function AssetsOverviewView({
  activeTab,
  onTabChange,
  dateRange,
  onDateChange,
}: AssetsOverviewViewProps) {
  return (
    <div className="flex flex-col gap-6">
      {/* Header: Tabs + Date Picker */}
      <AssetsHeaderContainer
        activeTab={activeTab}
        onTabChange={onTabChange}
        dateRange={dateRange}
        onDateChange={onDateChange}
      />

      {/* Overview Section: Stat Cards + Charts + Map */}
      <AssetsOverviewContainer
        activeTab={activeTab}
        dateRange={dateRange}
      />
    </div>
  );
}