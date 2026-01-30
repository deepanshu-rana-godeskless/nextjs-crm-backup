"use client"

import * as React from "react"
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  Undo2
} from "lucide-react"
import { DayButton, DayPicker, getDefaultClassNames } from "react-day-picker"
import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { DateTimeConstraint } from "@/types/type";

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = "label",
  buttonVariant = "ghost",
  formatters,
  components,
  ...props
}: React.ComponentProps<typeof DayPicker> & {
  buttonVariant?: React.ComponentProps<typeof Button>["variant"]
}) {
  const defaultClassNames = getDefaultClassNames()

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn(
        "bg-background group/calendar p-3 [--cell-size:--spacing(8)] [[data-slot=card-content]_&]:bg-transparent [[data-slot=popover-content]_&]:bg-transparent",
        String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`,
        String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`,
        className
      )}
      captionLayout={captionLayout}
      formatters={{
        formatMonthDropdown: (date) =>
          date.toLocaleString("default", { month: "short" }),
        ...formatters,
      }}
      classNames={{
        root: cn("w-fit", defaultClassNames.root),
        months: cn(
          "flex gap-4 flex-col md:flex-row relative",
          defaultClassNames.months
        ),
        month: cn("flex flex-col w-full gap-4", defaultClassNames.month),
        nav: cn(
          "flex items-center gap-1 w-full absolute top-0 inset-x-0 justify-between",
          defaultClassNames.nav
        ),
        button_previous: cn(
          buttonVariants({ variant: buttonVariant }),
          "size-(--cell-size) aria-disabled:opacity-50 p-0 select-none",
          defaultClassNames.button_previous
        ),
        button_next: cn(
          buttonVariants({ variant: buttonVariant }),
          "size-(--cell-size) aria-disabled:opacity-50 p-0 select-none",
          defaultClassNames.button_next
        ),
        month_caption: cn(
          "flex items-center justify-center h-(--cell-size) w-full px-(--cell-size)",
          defaultClassNames.month_caption
        ),
        dropdowns: cn(
          "w-full flex items-center text-sm font-medium justify-center h-(--cell-size) gap-1.5",
          defaultClassNames.dropdowns
        ),
        dropdown_root: cn(
          "relative has-focus:border-ring border border-input shadow-xs has-focus:ring-ring/50 has-focus:ring-[3px] rounded-md",
          defaultClassNames.dropdown_root
        ),
        dropdown: cn(
          "absolute bg-popover inset-0 opacity-0",
          defaultClassNames.dropdown
        ),
        caption_label: cn(
          "select-none font-medium",
          captionLayout === "label"
            ? "text-sm"
            : "rounded-md pl-2 pr-1 flex items-center gap-1 text-sm h-8 [&>svg]:text-muted-foreground [&>svg]:size-3.5",
          defaultClassNames.caption_label
        ),
        table: "w-full border-collapse",
        weekdays: cn("flex", defaultClassNames.weekdays),
        weekday: cn(
          "text-muted-foreground rounded-md flex-1 font-normal text-[0.8rem] select-none",
          defaultClassNames.weekday
        ),
        week: cn("flex w-full mt-2", defaultClassNames.week),
        week_number_header: cn(
          "select-none w-(--cell-size)",
          defaultClassNames.week_number_header
        ),
        week_number: cn(
          "text-[0.8rem] select-none text-muted-foreground",
          defaultClassNames.week_number
        ),
        day: cn(
          "relative w-full h-full p-0 text-center [&:first-child[data-selected=true]_button]:rounded-l-md [&:last-child[data-selected=true]_button]:rounded-r-md group/day aspect-square select-none",
          defaultClassNames.day
        ),
        range_start: cn(
          "rounded-l-md bg-accent",
          defaultClassNames.range_start
        ),
        range_middle: cn("rounded-none", defaultClassNames.range_middle),
        range_end: cn("rounded-r-md bg-accent", defaultClassNames.range_end),
        today: cn(
          "bg-accent text-accent-foreground rounded-md data-[selected=true]:rounded-none",
          defaultClassNames.today
        ),
        outside: cn(
          "text-muted-foreground aria-selected:text-muted-foreground",
          defaultClassNames.outside
        ),
        disabled: cn(
          "text-muted-foreground opacity-50",
          defaultClassNames.disabled
        ),
        hidden: cn("invisible", defaultClassNames.hidden),
        ...classNames,
      }}
      components={{
        Root: ({ className, rootRef, ...props }) => {
          return (
            <div
              data-slot="calendar"
              ref={rootRef}
              className={cn(className)}
              {...props}
            />
          )
        },
        Chevron: ({ className, orientation, ...props }) => {
          if (orientation === "left") {
            return (
              <ChevronLeftIcon className={cn("size-4", className)} {...props} />
            )
          }

          if (orientation === "right") {
            return (
              <ChevronRightIcon
                className={cn("size-4", className)}
                {...props}
              />
            )
          }

          return (
            <ChevronDownIcon className={cn("size-4", className)} {...props} />
          )
        },
        DayButton: CalendarDayButton,
        WeekNumber: ({ children, ...props }) => {
          return (
            <td {...props}>
              <div className="flex size-(--cell-size) items-center justify-center text-center">
                {children}
              </div>
            </td>
          )
        },
        ...components,
      }}
      {...props}
    />
  )
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  ...props
}: React.ComponentProps<typeof DayButton>) {
  const defaultClassNames = getDefaultClassNames();
  const ref = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);

  return (
    <Button
      ref={ref}
      variant="ghost"
      size="icon"
      data-day={day.date.toLocaleDateString()}
      data-selected-single={
        modifiers.selected &&
        !modifiers.range_start &&
        !modifiers.range_end &&
        !modifiers.range_middle
      }
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      className={cn(
        "data-[selected-single=true]:bg-primary data-[selected-single=true]:text-primary-foreground",
        "data-[range-middle=true]:bg-accent data-[range-middle=true]:text-accent-foreground",
        "data-[range-start=true]:bg-primary data-[range-start=true]:text-primary-foreground",
        "data-[range-end=true]:bg-primary data-[range-end=true]:text-primary-foreground",
        "group-data-[focused=true]/day:border-ring group-data-[focused=true]/day:ring-ring/50",
        "flex aspect-square w-full min-w-(--cell-size)",
        defaultClassNames.day,
        className
      )}
      {...props}
    />
  );
}

/* -------------------------------------------------------------------------- */
/*                                Calendar24                                  */
/* -------------------------------------------------------------------------- */

function Calendar24({
  value,
  onChange,
  constraints = { minOffsetMinutes: 60, minuteStep: 15 },
  className,
  disabled = false,
}: {
  value?: Date;
  onChange?: (date: Date | undefined) => void;
  constraints?: DateTimeConstraint;
  className?: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = React.useState(false);
  const [date, setDate] = React.useState<Date | undefined>(value);
  const [time, setTime] = React.useState<string>(
    value
      ? `${String(value.getHours()).padStart(2, "0")}:${String(
        value.getMinutes()
      ).padStart(2, "0")}`
      : ""
  );

  // Reset date and time if value prop is cleared
  React.useEffect(() => {
    if (value === undefined) {
      setDate(undefined);
      setTime("");
    }
  }, [value]);

  const step = constraints.minuteStep ?? 15;
  const offset = constraints.minOffsetMinutes ?? 0;

  /* --------------------- Freeze minDateTime (CRITICAL FIX) ---------------- */

  const minDateTime = React.useMemo(() => {
    const now = new Date();
    const d = new Date(now.getTime() + offset * 60 * 1000);
    d.setMinutes(Math.ceil(d.getMinutes() / step) * step, 0, 0);
    return d;
  }, [offset, step]);

  const minDate = React.useMemo(
    () =>
      new Date(
        minDateTime.getFullYear(),
        minDateTime.getMonth(),
        minDateTime.getDate()
      ),
    [minDateTime]
  );

  const minTimeStr = React.useMemo(
    () =>
      `${String(minDateTime.getHours()).padStart(2, "0")}:${String(
        minDateTime.getMinutes()
      ).padStart(2, "0")}`,
    [minDateTime]
  );

  /* ------------------ Default Time When Date Selected --------------------- */

  React.useEffect(() => {
    if (!date || time) return;
    setTime(minTimeStr);
  }, [date, time, minTimeStr]);

  /* ---------------- Prevent Infinite onChange Loop ------------------------ */

  const lastEmittedRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    if (disabled) return;
    if (!date || !time || !onChange) return;

    const [h, m] = time.split(":");
    const d = new Date(date);
    d.setHours(Number(h), Number(m), 0, 0);

    if (d < minDateTime) return;

    const ts = d.getTime();
    if (lastEmittedRef.current === ts) return;

    lastEmittedRef.current = ts;
    onChange(d);
  }, [date, time, minDateTime, onChange, disabled]);

  /* ----------------------- Disable Past Dates ----------------------------- */

  const isDateDisabled = React.useCallback(
    (d: Date) =>
      new Date(d.getFullYear(), d.getMonth(), d.getDate()) < minDate,
    [minDate]
  );

  /* ------------------------- Time Restrictions ---------------------------- */

  const isMinDate =
    date &&
    date.getFullYear() === minDate.getFullYear() &&
    date.getMonth() === minDate.getMonth() &&
    date.getDate() === minDate.getDate();

  const minTime = isMinDate ? minTimeStr : "00:00";

  /* ----------------------- Generate Time Slots ---------------------------- */

  const allowedTimes = React.useMemo(() => {
    const times: string[] = [];
    for (let h = 0; h < 24; h++) {
      for (let m = 0; m < 60; m += step) {
        const t = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
        if (!isMinDate || t >= minTime) times.push(t);
      }
    }
    return times;
  }, [isMinDate, minTime, step]);

  React.useEffect(() => {
    if (time && !allowedTimes.includes(time)) {
      setTime(allowedTimes[0]);
    }
  }, [allowedTimes, time]);

  //handle reset function
  const handleReset = React.useCallback(() => {
    setDate(undefined);
    setTime("");
    lastEmittedRef.current = null;
    onChange?.(undefined);
  }, [onChange]);


  /* ------------------------------- Render -------------------------------- */

  return (
    <div className={cn("flex flex-wrap gap-2", className, disabled && "cursor-not-allowed opacity-50")}> 
      {/* Date */}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className={cn(
              "min-w-[120px] flex-1 justify-between font-normal h-10",
              value ? "text-foreground" : "text-muted-foreground"
            )}
            disabled={disabled}
          >
            {date
              ? `${String(date.getDate()).padStart(2, "0")} ${date.toLocaleString(
                "default",
                { month: "short" }
              )}, ${date.getFullYear()}`
              : "Select date"}
            <ChevronDownIcon />
          </Button>
        </PopoverTrigger>

        <PopoverContent className="p-0 relative" align="start">
          {/* Reset button */}
          {(date || time) && (
            <button
              type="button"
              onClick={() => {
                handleReset();
                setOpen(false);
              }}
              className="absolute right-2 top-2 z-10 rounded-md p-1 text-muted-foreground hover:text-foreground hover:bg-accent mt-2"
              aria-label="Reset date and time"
              disabled={disabled}
            >
              <Undo2 className="h-4 w-4" />
            </button>
          )}

          <Calendar
            mode="single"
            selected={date}
            onSelect={(d) => {
              if (disabled) return;
              setDate(d);
              setOpen(false);
            }}
            disabled={isDateDisabled}
            captionLayout="dropdown"
          />
        </PopoverContent>

      </Popover>

      {/* Time */}
      <TimeDropdown
        value={time}
        onChange={disabled ? () => {} : setTime}
        options={allowedTimes}
        showReset={Boolean(date || time)}
        onReset={disabled ? undefined : handleReset}
        disabled={disabled}
      />

    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              Time Dropdown                                 */
/* -------------------------------------------------------------------------- */

function TimeDropdown({
  value,
  onChange,
  options,
  showReset,
  onReset,
  disabled = false,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  showReset?: boolean;
  onReset?: () => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = React.useState(false);

  return (
    <Popover open={disabled ? false : open} onOpenChange={disabled ? undefined : setOpen} modal={true}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "min-w-[90px] flex-1 justify-between font-normal h-10",
            value ? "text-foreground" : "text-muted-foreground",
            disabled && "opacity-50 cursor-not-allowed"
          )}
        >
          {value || "Select time"}
          <ChevronDownIcon className="size-4 opacity-60" />
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-32 p-0 relative">
        {showReset && onReset && (
          <button
            type="button"
            onClick={() => {
              onReset();
              setOpen(false);
            }}
            className="absolute right-1 top-1 z-10 rounded-md p-1 text-muted-foreground hover:text-foreground hover:bg-accent mt-0"
            aria-label="Reset time"
          >
            <Undo2 className="h-4 w-4" />
          </button>
        )}

        <div className="max-h-48 overflow-y-auto">
          {options.map((t) => (
            <button
              key={t}
              onClick={() => {
                onChange(t);
                setOpen(false);
              }}
              className={cn(
                "w-full px-3 py-2 text-left hover:bg-accent",
                value === t && "bg-accent text-accent-foreground"
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

// Popover calendar for past and present dates only (no future)
function PastOnlyCalendar({
  value,
  onChange,
  className,
  disabled = false,
  placeholder = "Select date",
}: {
  value?: Date;
  onChange?: (date: Date | undefined) => void;
  className?: string;
  disabled?: boolean;
  placeholder?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "min-w-[120px] flex-1 justify-between font-normal h-10",
            value ? "text-foreground" : "text-muted-foreground",
            className
          )}
          disabled={disabled}
        >
          {value
            ? `${String(value.getDate()).padStart(2, "0")} ${value.toLocaleString("default", { month: "short" })}, ${value.getFullYear()}`
            : placeholder}
          <ChevronDownIcon />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-0 relative" align="start">
        <Calendar
          mode="single"
          selected={value}
          onSelect={(date) => {
            if (disabled) return;
            onChange?.(date);
            setOpen(false);
          }}
          disabled={(date) => {
            const d = new Date(date);
            d.setHours(0, 0, 0, 0);
            return d > today;
          }}
          captionLayout="dropdown"
          showOutsideDays
        />
      </PopoverContent>
    </Popover>
  );
}

export { Calendar, CalendarDayButton, Calendar24, PastOnlyCalendar }
