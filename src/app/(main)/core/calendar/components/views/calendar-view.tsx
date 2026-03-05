"use client";

import React, { useRef, useMemo, useEffect, useCallback, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import resourceTimelinePlugin from "@fullcalendar/resource-timeline";
import interactionPlugin from "@fullcalendar/interaction";
import type { EventInput } from "@fullcalendar/core";
import { DateRange } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { getEventColor, generateAgentColor } from "../../lib/calendar-utils";
import { CalendarEventContent } from "../helpers/calendar-event-content";
import type { FRAgent, CalendarViewMode } from "../../types/calendar";

// ============ Types ============

interface CalendarViewProps {
  agents: FRAgent[];
  timezone: string;
  viewMode: CalendarViewMode;
  dateRange: DateRange;
  onViewModeChange: (mode: CalendarViewMode) => void;
  onVisibleRangeChange: (from: Date, to: Date) => void;
}

// ============ Main Component ============

export function CalendarView({
  agents,
  timezone,
  viewMode,
  dateRange,
  onViewModeChange,
  onVisibleRangeChange,
}: CalendarViewProps) {
  const calendarRef = useRef<FullCalendar>(null);
  const [currentDate, setCurrentDate] = useState<Date>(() => new Date());
  const [isMobile, setIsMobile] = useState(false);
  // Guard to prevent echoing range changes back during programmatic navigation
  const suppressRangeCallback = useRef(false);

  // Sync currentDate from FullCalendar + propagate range to parent
  const handleDatesSet = useCallback(
    (dateInfo: { start: Date; end: Date; view: { currentStart: Date; type: string } }) => {
      setCurrentDate(dateInfo.view.currentStart);
      // Propagate visible range to parent (for DatePicker sync on prev/next/today)
      if (!suppressRangeCallback.current) {
        onVisibleRangeChange(dateInfo.start, dateInfo.end);
      }
    },
    [onVisibleRangeChange]
  );

  // Mobile detection
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // View mode → FullCalendar view name
  const getViewName = (mode: CalendarViewMode): string => {
    switch (mode) {
      case "day": return "resourceTimelineDay";
      case "3days": return "resourceTimeline3Days";
      case "week": return "resourceTimelineWeek";
      case "month": return "resourceTimelineMonth";
      case "custom": return "resourceTimelineCustom";
      default: return "resourceTimelineDay";
    }
  };

  // Stable timestamps for the effect dependency array
  const fromTime = dateRange.from?.getTime() ?? 0;
  const toTime = dateRange.to?.getTime() ?? 0;

  // Compute custom view duration
  const customDays = useMemo(() => {
    if (viewMode !== "custom" || !dateRange.from || !dateRange.to) return 1;
    const start = dateRange.from;
    const end = dateRange.to;
    return Math.max(1, Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewMode, fromTime, toTime]);

  // Sync view mode changes to FullCalendar
  useEffect(() => {
    if (!calendarRef.current) return;
    const api = calendarRef.current.getApi();
    const t = setTimeout(() => {
      suppressRangeCallback.current = true;
      api.changeView(getViewName(viewMode));
      // For custom view, navigate to the start date
      if (viewMode === "custom" && dateRange.from) {
        requestAnimationFrame(() => {
          api.gotoDate(dateRange.from!);
        });
      }
      // Allow the datesSet to fire once, then stop suppressing
      requestAnimationFrame(() => {
        suppressRangeCallback.current = false;
      });
    }, 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewMode, fromTime, toTime]);

  // Transform agents → FullCalendar resources
  const resources = useMemo(() => {
    return agents.map((agent) => ({
      id: String(agent.user_id),
      title: agent.field_rep_name,
      extendedProps: {
        status: agent.status,
        rating: agent.rating,
        color: agent.group_colour || generateAgentColor(agent.agent_id),
      },
    }));
  }, [agents]);

  // Transform visits → FullCalendar events
  const events = useMemo<EventInput[]>(() => {
    return agents.flatMap((agent) =>
      agent.visits.map((visit) => {
        // Strip Z suffix — converted times are already in local timezone
        const startTime = visit.expected_start_time_converted?.replace("Z", "") || "";
        const endTime = visit.expected_end_time_converted?.replace("Z", "") || "";

        return {
          id: String(visit.id),
          title: visit.name,
          start: startTime,
          end: endTime,
          resourceId: String(agent.user_id),
          color: getEventColor(visit.priority),
          extendedProps: {
            ticketId: visit.ticket,
            customerName: visit.customer_name,
            address: visit.address,
            priority: visit.priority,
            visitType: visit.visit_type,
            frStatus: visit.fr_status,
            frName: visit.fr_name,
          },
        };
      })
    );
  }, [agents]);

  // Navigation handlers — these navigate FullCalendar internally;
  // datesSet callback propagates the new range to parent
  const handlePrev = useCallback(() => {
    calendarRef.current?.getApi().prev();
  }, []);

  const handleNext = useCallback(() => {
    calendarRef.current?.getApi().next();
  }, []);

  const handleToday = useCallback(() => {
    calendarRef.current?.getApi().today();
  }, []);

  // Format header date — show range for custom mode, single date otherwise
  const headerDateStr = useMemo(() => {
    if (viewMode === "custom" && dateRange.from && dateRange.to) {
      const opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" };
      return `${dateRange.from.toLocaleDateString("en-US", opts)} – ${dateRange.to.toLocaleDateString("en-US", opts)}`;
    }
    try {
      return currentDate.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
        ...(timezone ? { timeZone: timezone } : {}),
      });
    } catch {
      return currentDate.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    }
  }, [currentDate, timezone, viewMode, dateRange]);

  // Mobile fallback
  if (isMobile) {
    return (
      <div className="flex-1 rounded-xl border bg-card/50 backdrop-blur-sm p-4">
        <p className="text-sm text-muted-foreground text-center py-8">
          Calendar timeline view is optimized for desktop. Please use a wider screen for the best experience.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 min-h-0 rounded-xl border bg-card/50 backdrop-blur-sm overflow-hidden">
      {/* Calendar Header */}
      <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b bg-card/80">
        {/* Left: Navigation */}
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={handlePrev} className="h-7 w-7 cursor-pointer" disabled={viewMode === "custom"}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={handleToday} className="h-7 text-xs cursor-pointer" disabled={viewMode === "custom"}>
            Today
          </Button>
          <Button variant="ghost" size="icon" onClick={handleNext} className="h-7 w-7 cursor-pointer" disabled={viewMode === "custom"}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <span className="text-sm font-medium ml-2 text-foreground">{headerDateStr}</span>
        </div>

        {/* Right: View Switcher */}
        <div className="flex items-center gap-0.5 bg-muted rounded-lg p-0.5">
          {(["day", "3days", "week", "month"] as CalendarViewMode[]).map((mode) => (
            <Button
              key={mode}
              variant={viewMode === mode ? "default" : "ghost"}
              size="sm"
              onClick={() => onViewModeChange(mode)}
              className={cn(
                "h-7 text-xs capitalize cursor-pointer rounded-md",
                viewMode === mode && "shadow-sm",
                viewMode !== mode && "hover:bg-accent"
              )}
            >
              {mode === "3days" ? "3 Days" : mode}
            </Button>
          ))}
          {viewMode === "custom" && (
            <Button
              variant="default"
              size="sm"
              className="h-7 text-xs cursor-pointer rounded-md shadow-sm"
            >
              Custom
            </Button>
          )}
        </div>
      </div>

      {/* Calendar Body */}
      <div className="flex-1 min-h-0 overflow-hidden">
        <FullCalendar
          ref={calendarRef}
          plugins={[resourceTimelinePlugin, interactionPlugin]}
          initialView="resourceTimelineDay"
          views={{
            resourceTimeline3Days: {
              type: "resourceTimeline",
              duration: { days: 3 },
              buttonText: "3 Days",
            },
            resourceTimelineCustom: {
              type: "resourceTimeline",
              duration: { days: customDays },
              buttonText: "Custom",
            },
          }}
          schedulerLicenseKey="CC-Attribution-NonCommercial-NoDerivatives"
          resources={resources}
          events={events}
          resourceAreaHeaderContent="Field Agents"
          resourceAreaWidth="180px"
          slotMinTime="00:00:00"
          slotMaxTime="24:00:00"
          slotDuration="01:00:00"
          slotLabelInterval="01:00:00"
          height="100%"
          headerToolbar={false}
          editable={false}
          selectable={false}
          eventContent={(info) => <CalendarEventContent eventInfo={info} />}
          resourceLabelContent={(info) => (
            <div className="flex items-center gap-2 px-2 py-1 cursor-default">
              <div
                className={cn(
                  "w-2 h-2 rounded-full shrink-0",
                  info.resource.extendedProps?.status === "available"
                    ? "bg-green-500"
                    : "bg-red-400"
                )}
              />
              <span className="text-xs font-medium truncate">{info.resource.title}</span>
            </div>
          )}
          eventDidMount={(info) => {
            info.el.style.borderRadius = "4px";
          }}
          nowIndicator={true}
          timeZone="local"
          datesSet={handleDatesSet}
        />
      </div>

      {/* Legend */}
      <div className="flex items-center gap-5 px-4 py-2 border-t bg-card/80 text-[11px] text-muted-foreground">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-sm bg-red-500" />
          <span>Critical</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-sm bg-orange-500" />
          <span>High</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-sm bg-blue-500" />
          <span>Medium</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-sm bg-slate-500" />
          <span>Low</span>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-green-500" />
          <span>Available</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-red-400" />
          <span>Away</span>
        </div>
      </div>
    </div>
  );
}
