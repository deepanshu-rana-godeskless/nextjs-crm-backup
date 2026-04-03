"use client";

import * as React from "react";
import { CalendarDays } from "lucide-react";
import { addDays, format, subDays, startOfMonth, endOfMonth, subMonths, isSameDay } from "date-fns";
import { DateRange } from "react-day-picker";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface DatePickerWithRangeProps extends React.HTMLAttributes<HTMLDivElement> {
  onDateChange?: (from: string, to: string) => void;
  value?: DateRange;
}

interface DateRangePreset {
  label: string;
  getValue: () => DateRange;
}

const getPresets = (): DateRangePreset[] => {
  const today = new Date();
  return [
    {
      label: "Next 7 Days",
      getValue: () => ({ from: today, to: addDays(today, 7) }),
    },
    {
      label: "Next 2 Weeks",
      getValue: () => ({ from: today, to: addDays(today, 14) }),
    },
    {
      label: "This Month",
      getValue: () => ({ from: startOfMonth(today), to: endOfMonth(today) }),
    },
    {
      label: "Last 7 Days",
      getValue: () => ({ from: subDays(today, 7), to: today }),
    },
    {
      label: "Last 1 Month",
      getValue: () => ({ from: subMonths(today, 1), to: today }),
    },
    {
      label: "Last 3 Months",
      getValue: () => ({ from: subMonths(today, 3), to: today }),
    },
  ];
};

function getActivePresetIndex(dateRange: DateRange | undefined, presets: DateRangePreset[]): number {
  if (!dateRange?.from || !dateRange?.to) return -1;
  for (let i = 0; i < presets.length; i++) {
    const presetRange = presets[i].getValue();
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
      to: addDays(new Date(), 7),
    }
  );

  const activePresetIndex = getActivePresetIndex(date, presets);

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
              "h-8 w-full sm:w-[260px] justify-start text-left font-normal text-sm cursor-pointer flex items-center gap-1.5 px-3 py-1.5",
              !date && "text-muted-foreground"
            )}
          >
            <CalendarDays className="h-4 w-4 shrink-0" />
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
          <div className="flex flex-col md:flex-row gap-0">
            <div className="flex md:flex-col gap-1 p-2 border-b md:border-b-0 md:border-r bg-muted/30">
              {presets.map((preset, index) => (
                <Button
                  key={preset.label}
                  variant={activePresetIndex === index ? "default" : "ghost"}
                  size="sm"
                  className="text-sm justify-start md:w-32 cursor-pointer"
                  onClick={() => handlePresetClick(preset)}
                >
                  {preset.label}
                </Button>
              ))}
            </div>
            <Calendar
              initialFocus
              mode="range"
              defaultMonth={date?.from}
              selected={date}
              onSelect={handleSelect}
              numberOfMonths={2}
            />
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
