"use client";

import * as React from "react";
import { FileCheck, Search, RotateCcw, Download, FileUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ComboBox, type ComboBoxOption } from "@/components/ui/combobox";
import { DatePickerWithRange } from "./date-picker-with-range";
import type { DateRange } from "react-day-picker";
import type {
  FilterDataAgent,
  StatusItem,
  RequestorItem,
} from "@/app/(main)/core/reports/types/reports";

interface FieldServiceResolutionHeaderProps {
  // Filter data
  agents: FilterDataAgent[];
  statuses: StatusItem[];
  requestors: RequestorItem[];

  // Filter state
  searchText: string;
  onSearchTextChange: (value: string) => void;
  dateRange: DateRange | undefined;
  onDateRangeChange: (from: string, to: string) => void;
  selectedAgentId: string | null;
  onAgentChange: (value: string | null) => void;
  selectedStatus: string | null;
  onStatusChange: (value: string | null) => void;
  selectedRequestorId: string | null;
  onRequestorChange: (value: string | null) => void;

  // Actions
  onSearch: () => void;
  onReset: () => void;
  onDownloadHistory: () => void;
  onExport: () => void;
  selectedCount: number;
}

export function FieldServiceResolutionHeader({
  agents,
  statuses,
  requestors,
  searchText,
  onSearchTextChange,
  dateRange,
  onDateRangeChange,
  selectedAgentId,
  onAgentChange,
  selectedStatus,
  onStatusChange,
  selectedRequestorId,
  onRequestorChange,
  onSearch,
  onReset,
  onDownloadHistory,
  onExport,
  selectedCount,
}: FieldServiceResolutionHeaderProps) {
  // Build combobox options
  const agentOptions: ComboBoxOption[] = React.useMemo(
    () =>
      agents.map((a) => ({
        value: String(a.id),
        label: a.full_name,
      })),
    [agents]
  );

  const statusOptions: ComboBoxOption[] = React.useMemo(
    () =>
      statuses.map((s) => ({
        value: s.name,
        label: s.name,
      })),
    [statuses]
  );

  const requestorOptions: ComboBoxOption[] = React.useMemo(
    () =>
      requestors
        .filter((r) => r.full_name)
        .map((r) => ({
          value: String(r.id),
          label: r.full_name!,
        })),
    [requestors]
  );

  return (
    <div className="flex flex-col gap-5">
      {/* Row 0: Title + DatePicker */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary shrink-0">
            <FileCheck className="size-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold text-foreground">
                Field Service Resolution Report
              </h2>
              <Badge
                variant="destructive"
                className="text-[10px] px-1.5 py-0 h-4.5 leading-none"
              >
                New
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              Extract the Checklists, SCR forms, and Notes submitted by the Field
              Agents for the selected tickets.
            </p>
          </div>
        </div>
        <div className="w-full sm:w-auto shrink-0">
          <DatePickerWithRange
            value={dateRange}
            onDateChange={onDateRangeChange}
          />
        </div>
      </div>

      {/* Filters Row: lg = single row, md = two rows, sm = stacked */}
      <div className="flex flex-col gap-3">
        {/* Inputs + Comboboxes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          <Input
            placeholder="Subject/ID"
            value={searchText}
            onChange={(e) => onSearchTextChange(e.target.value)}
            className="h-10"
          />
          <ComboBox
            options={agentOptions}
            value={selectedAgentId}
            onChange={onAgentChange}
            placeholder="Select Agent"
          />
          <ComboBox
            options={statusOptions}
            value={selectedStatus}
            onChange={onStatusChange}
            placeholder="Select Status"
          />
          <ComboBox
            options={requestorOptions}
            value={selectedRequestorId}
            onChange={onRequestorChange}
            placeholder="Select Requestor"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-end gap-3">
          <Button
            onClick={onSearch}
            className="bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer"
          >
            <Search className="mr-2 h-4 w-4" />
            Search
          </Button>

          <Button
            variant="outline"
            className="border-red-300 bg-red-50 text-red-600 hover:bg-red-100 cursor-pointer"
            onClick={onReset}
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Reset
          </Button>

          <Button
            variant="outline"
            className="cursor-pointer"
            onClick={onDownloadHistory}
          >
            <Download className="mr-2 h-4 w-4" />
            Download History
          </Button>

          <Button
            variant="outline"
            className="cursor-pointer"
            onClick={onExport}
            disabled={selectedCount === 0}
          >
            <FileUp className="mr-2 h-4 w-4" />
            Export{selectedCount > 0 ? ` (${selectedCount})` : ""}
          </Button>
        </div>
      </div>
    </div>
  );
}
