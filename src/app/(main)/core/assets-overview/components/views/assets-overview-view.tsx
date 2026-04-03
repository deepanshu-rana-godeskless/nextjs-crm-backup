"use client";

import { DateRange } from "react-day-picker";
import { AssetsHeaderContainer } from "../containers/assets-header-container";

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

      {/* Future sections will go here */}
    </div>
  );
}