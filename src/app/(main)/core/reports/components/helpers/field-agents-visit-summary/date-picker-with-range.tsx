"use client";

import * as React from "react";
import { CalendarDays } from "lucide-react";
import { addDays, format, subDays, startOfMonth, endOfMonth, subMonths, subYears, isSameDay } from "date-fns";
import { DateRange } from "react-day-picker";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface DatePickerWithRangeProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Called whenever a complete date range (both from & to) is selected */
  onDateChange?: (from: string, to: string) => void;
  /** Controlled value — pass in if you manage state externally */
  value?: DateRange;
}

// ============================================================================
// PRESET DATE RANGES
// ============================================================================

interface DateRangePreset {
  label: string;
  getValue: () => DateRange;
  tooltipText: string;
}

const getPresets = (): DateRangePreset[] => {
  const today = new Date();
  return [
    {
      label: "Last 7 Days",
      getValue: () => ({
        from: subDays(today, 7),
        to: today,
      }),
      tooltipText: "Last 7 days",
    },
    {
      label: "Last 1 Month",
      getValue: () => ({
        from: subMonths(today, 1),
        to: today,
      }),
      tooltipText: "Last 30 days",
    },
    {
      label: "Last 3 Months",
      getValue: () => ({
        from: subMonths(today, 3),
        to: today,
      }),
      tooltipText: "Last 3 months",
    },
    {
      label: "Last 6 Months",
      getValue: () => ({
        from: subMonths(today, 6),
        to: today,
      }),
      tooltipText: "Last 6 months",
    },
    {
      label: "Last 1 Year",
      getValue: () => ({
        from: subYears(today, 1),
        to: today,
      }),
      tooltipText: "Last year",
    },
    {
      label: "Last 2 Years",
      getValue: () => ({
        from: subYears(today, 2),
        to: today,
      }),
      tooltipText: "Last 2 years",
    },
    {
      label: "Last 3 Years",
      getValue: () => ({
        from: subYears(today, 3),
        to: today,
      }),
      tooltipText: "Last 3 years",
    },
    {
      label: "Last 5 Years",
      getValue: () => ({
        from: subYears(today, 5),
        to: today,
      }),
      tooltipText: "Last 5 years",
    },
  ];
};

// ============================================================================
// HELPER FUNCTION TO DETECT ACTIVE PRESET
// ============================================================================

function getActivePresetIndex(dateRange: DateRange | undefined, presets: DateRangePreset[]): number {
  if (!dateRange?.from || !dateRange?.to) return -1;
  
  for (let i = 0; i < presets.length; i++) {
    const preset = presets[i];
    const presetRange = preset.getValue();
    if (
      presetRange.from &&
      presetRange.to &&
      isSameDay(dateRange.from, presetRange.from) &&
      isSameDay(dateRange.to, presetRange.to)
    ) {
      return i;
    }
  }
  return -1;
}

export function DatePickerWithRange({
  className,
  onDateChange,
  value,
}: DatePickerWithRangeProps) {
  const presets = getPresets();
  const [date, setDate] = React.useState<DateRange | undefined>(
    value ?? {
      from: subDays(new Date(), 7),
      to: new Date(),
    }
  );

  const activePresetIndex = getActivePresetIndex(date, presets);

  // Sync controlled value changes
  React.useEffect(() => {
    if (value) setDate(value);
  }, [value]);

  const handleSelect = (range: DateRange | undefined) => {
    setDate(range);
    if (range?.from && range?.to && onDateChange) {
      onDateChange(
        format(range.from, "yyyy-MM-dd"),
        format(range.to, "yyyy-MM-dd")
      );
    }
  };

  const handlePresetClick = (preset: DateRangePreset) => {
    const range = preset.getValue();
    handleSelect(range);
  };

  return (
    <div className={cn("grid gap-2", className)}>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant="outline"
            className={cn(
              "w-full sm:w-[260px] justify-start text-left font-normal text-sm cursor-pointer",
              !date && "text-muted-foreground"
            )}
          >
            <CalendarDays className="mr-2 h-4 w-4 shrink-0" />
            {date?.from ? (
              date.to ? (
                <>
                  {format(date.from, "LLL dd, y")} &ndash;{" "}
                  {format(date.to, "LLL dd, y")}
                </>
              ) : (
                format(date.from, "LLL dd, y")
              )
            ) : (
              <span>Pick a date</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="end">
          <TooltipProvider>
            <div className="flex flex-col md:flex-row gap-0">
              {/* ── Presets Sidebar ────────────────────────────────────────── */}
              <div className="flex md:flex-col gap-1 p-2 border-b md:border-b-0 md:border-r bg-muted/30">
                {presets.map((preset, index) => (
                  <Tooltip key={preset.label} delayDuration={200}>
                    <TooltipTrigger asChild>
                      <Button
                        variant={activePresetIndex === index ? "default" : "ghost"}
                        size="sm"
                        className="text-sm justify-start md:w-32 cursor-pointer"
                        onClick={() => handlePresetClick(preset)}
                      >
                        {preset.label}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="right" className="text-xs">
                      {preset.tooltipText}
                    </TooltipContent>
                  </Tooltip>
                ))}
              </div>

              {/* ── Calendar ────────────────────────────────────────────────── */}
              <Calendar
                initialFocus
                mode="range"
                defaultMonth={date?.from}
                selected={date}
                onSelect={handleSelect}
                numberOfMonths={2}
                disabled={(calDate) => calDate > new Date()}
              />
            </div>
          </TooltipProvider>
        </PopoverContent>
      </Popover>
    </div>
  );
}

