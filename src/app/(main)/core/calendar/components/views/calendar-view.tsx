"use client";

import React, { useRef, useState, useMemo, useEffect, useCallback } from "react";
import FullCalendar from "@fullcalendar/react";
import resourceTimelinePlugin from "@fullcalendar/resource-timeline";
import interactionPlugin from "@fullcalendar/interaction";
import type { EventInput } from "@fullcalendar/core";
import { differenceInCalendarDays, format } from "date-fns";
import { DateRange } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { getEventColor, generateAgentColor } from "../../lib/calendar-utils";
import { CalendarEventContent } from "../helpers/calendar-event-content";
import type { FRAgent, CalendarViewMode, UnassignedTicket, PendingSchedule } from "../../types/calendar";

// ============ Types ============

interface CalendarViewProps {
  agents: FRAgent[];
  timezone: string;
  dateRange: DateRange;
  onVisibleRangeChange: (from: Date, to: Date) => void;
  onTicketDrop?: (pending: PendingSchedule) => void;
}

// ============ Helpers ============

/** Compute which view tabs are allowed based on the date range span */
function getAvailableViews(dateRange: DateRange): CalendarViewMode[] {
  if (!dateRange.from || !dateRange.to) return ["day"];
  const days = differenceInCalendarDays(dateRange.to, dateRange.from) + 1;
  const views: CalendarViewMode[] = ["day"];
  if (days >= 3) views.push("3days");
  if (days >= 7) views.push("week");
  if (days >= 28) views.push("month");
  return views;
}

/** Map CalendarViewMode → FullCalendar view name */
function getViewName(mode: CalendarViewMode): string {
  switch (mode) {
    case "day": return "resourceTimelineDay";
    case "3days": return "resourceTimeline3Days";
    case "week": return "resourceTimelineWeek";
    case "month": return "resourceTimelineMonth";
    default: return "resourceTimelineDay";
  }
}

// ============ Main Component ============

export function CalendarView({
  agents,
  timezone,
  dateRange,
  onVisibleRangeChange,
  onTicketDrop,
}: CalendarViewProps) {
  const calendarRef = useRef<FullCalendar>(null);
  const [viewMode, setViewMode] = useState<CalendarViewMode>("day");
  const [currentDate, setCurrentDate] = useState<Date>(() => new Date());
  const [isMobile, setIsMobile] = useState(false);

  // No suppressCallback or lastReportedRange needed — range is only reported
  // from explicit nav handlers, never from datesSet.

  // ---- Available views from date range ----
  const availableViews = useMemo(() => getAvailableViews(dateRange), [dateRange]);

  // Auto-downgrade viewMode if it becomes unavailable
  useEffect(() => {
    if (!availableViews.includes(viewMode)) {
      setViewMode(availableViews[availableViews.length - 1]);
    }
  }, [availableViews, viewMode]);

  // Mobile detection
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // ---- datesSet: ONLY syncs the header date display — never propagates range ----
  // Range updates are handled exclusively in handlePrev/Next/Today nav handlers.
  // This prevents: (1) double API call on mount, (2) view-tab clicks mutating the date picker.
  const handleDatesSet = useCallback(
    (dateInfo: { start: Date; end: Date; view: { currentStart: Date } }) => {
      setCurrentDate(dateInfo.view.currentStart);
    },
    []
  );

  // ---- Sync viewMode changes to FullCalendar (pure visualization — no date range side effects) ----
  useEffect(() => {
    if (!calendarRef.current) return;
    const api = calendarRef.current.getApi();
    const currentFCView = api.view.type;
    const targetView = getViewName(viewMode);
    if (currentFCView === targetView) return;
    const t = setTimeout(() => {
      api.changeView(targetView);
    }, 0);
    return () => clearTimeout(t);
  }, [viewMode]);

  // ---- When dateRange.from changes (from picker), navigate FC to that start date ----
  // This keeps FC visually anchored to the picker's selected start date.
  const prevFromTime = useRef<number>(dateRange.from?.getTime() ?? 0);

  useEffect(() => {
    const fromTime = dateRange.from?.getTime() ?? 0;
    if (fromTime === prevFromTime.current) return;
    prevFromTime.current = fromTime;
    if (!calendarRef.current || !dateRange.from) return;
    calendarRef.current.getApi().gotoDate(dateRange.from);
  }, [dateRange]);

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

  // Navigation handlers — call onVisibleRangeChange EXPLICITLY after each nav.
  // This is the ONLY place range changes are reported to the parent.
  // datesSet is intentionally NOT used for this to avoid double-calls and
  // view-switch side effects.
  const handlePrev = useCallback(() => {
    if (!calendarRef.current) return;
    const api = calendarRef.current.getApi();
    api.prev();
    const view = api.view;
    // view.activeEnd is exclusive — subtract 1ms for inclusive end
    const inclusiveEnd = new Date(view.activeEnd.getTime() - 86400000);
    onVisibleRangeChange(view.activeStart, inclusiveEnd);
  }, [onVisibleRangeChange]);

  const handleNext = useCallback(() => {
    if (!calendarRef.current) return;
    const api = calendarRef.current.getApi();
    api.next();
    const view = api.view;
    const inclusiveEnd = new Date(view.activeEnd.getTime() - 86400000);
    onVisibleRangeChange(view.activeStart, inclusiveEnd);
  }, [onVisibleRangeChange]);

  const handleToday = useCallback(() => {
    if (!calendarRef.current) return;
    const api = calendarRef.current.getApi();
    api.today();
    const view = api.view;
    const inclusiveEnd = new Date(view.activeEnd.getTime() - 86400000);
    onVisibleRangeChange(view.activeStart, inclusiveEnd);
  }, [onVisibleRangeChange]);

  // View mode tab — pure visualization change, no date range side effects
  const handleViewModeSwitch = useCallback((mode: CalendarViewMode) => {
    setViewMode(mode);
  }, []);

  // ---- External drop: ticket from UT panel landed on the calendar ----
  const handleEventReceive = useCallback(
    (info: any) => {
      if (!onTicketDrop) {
        info.revert();
        return;
      }

      const ticketData: UnassignedTicket | undefined =
        info.event.extendedProps?.ticketData;
      if (!ticketData) {
        info.revert();
        return;
      }

      // Determine which agent row it was dropped on
      const resourceIds = info.event.getResources().map((r: any) => r.id);
      const agentId = resourceIds.length > 0 ? Number(resourceIds[0]) : 0;
      const agent = agents.find((a) => a.user_id === agentId);
      const agentName = agent?.field_rep_name || "Unknown Agent";

      const startTime: Date = info.event.start;
      const endTime: Date = info.event.end || new Date(startTime.getTime() + 2 * 60 * 60 * 1000);

      // Style the temp event with the ticket's priority color
      const color = getEventColor(ticketData.priority);
      info.event.setProp("color", color);
      info.event.setProp("display", "auto");

      onTicketDrop({
        ticket: ticketData,
        agentId,
        agentName,
        startTime,
        endTime,
        revert: () => info.event.remove(),
      });
    },
    [onTicketDrop, agents]
  );

  // Format header date — show range for multi-day views
  const headerDateStr = useMemo(() => {
    if (dateRange.from && dateRange.to) {
      const days = differenceInCalendarDays(dateRange.to, dateRange.from) + 1;
      if (days > 1) {
        return `${format(dateRange.from, "MMM d, yyyy")} – ${format(dateRange.to, "MMM d, yyyy")}`;
      }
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
  }, [currentDate, timezone, dateRange]);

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
          <Button variant="ghost" size="icon" onClick={handlePrev} className="h-7 w-7 cursor-pointer">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={handleToday} className="h-7 text-xs cursor-pointer">
            Today
          </Button>
          <Button variant="ghost" size="icon" onClick={handleNext} className="h-7 w-7 cursor-pointer">
            <ChevronRight className="h-4 w-4" />
          </Button>
          <span className="text-sm font-medium ml-2 text-foreground">{headerDateStr}</span>
        </div>

        {/* Right: View Switcher — only available views */}
        <div className="flex items-center gap-0.5 bg-muted rounded-lg p-0.5">
          {availableViews.map((mode) => (
            <Button
              key={mode}
              variant={viewMode === mode ? "default" : "ghost"}
              size="sm"
              onClick={() => handleViewModeSwitch(mode)}
              className={cn(
                "h-7 text-xs capitalize cursor-pointer rounded-md",
                viewMode === mode && "shadow-sm",
                viewMode !== mode && "hover:bg-accent"
              )}
            >
              {mode === "3days" ? "3 Days" : mode}
            </Button>
          ))}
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
          droppable={true}
          eventReceive={handleEventReceive}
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
