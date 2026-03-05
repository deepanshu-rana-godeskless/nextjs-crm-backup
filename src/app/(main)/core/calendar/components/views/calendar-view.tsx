"use client";

import React, { useRef, useState, useMemo, useEffect, useCallback } from "react";
import FullCalendar from "@fullcalendar/react";
import resourceTimelinePlugin from "@fullcalendar/resource-timeline";
import interactionPlugin from "@fullcalendar/interaction";
import type { EventInput } from "@fullcalendar/core";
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
}

// ============ Main Component ============

export function CalendarView({ agents, timezone }: CalendarViewProps) {
  const calendarRef = useRef<FullCalendar>(null);
  const [viewMode, setViewMode] = useState<CalendarViewMode>("day");
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [isMobile, setIsMobile] = useState(false);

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
      default: return "resourceTimelineDay";
    }
  };

  // Sync view mode changes
  useEffect(() => {
    if (calendarRef.current) {
      const t = setTimeout(() => {
        calendarRef.current?.getApi().changeView(getViewName(viewMode));
      }, 0);
      return () => clearTimeout(t);
    }
  }, [viewMode]);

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

  // Navigation handlers
  const handlePrev = useCallback(() => {
    if (calendarRef.current) {
      calendarRef.current.getApi().prev();
      setCurrentDate(calendarRef.current.getApi().getDate());
    }
  }, []);

  const handleNext = useCallback(() => {
    if (calendarRef.current) {
      calendarRef.current.getApi().next();
      setCurrentDate(calendarRef.current.getApi().getDate());
    }
  }, []);

  const handleToday = useCallback(() => {
    if (calendarRef.current) {
      calendarRef.current.getApi().today();
      setCurrentDate(calendarRef.current.getApi().getDate());
    }
  }, []);

  // Format header date
  const headerDateStr = useMemo(() => {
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
  }, [currentDate, timezone]);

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

        {/* Right: View Switcher */}
        <div className="flex items-center gap-0.5 bg-muted rounded-lg p-0.5">
          {(["day", "3days", "week", "month"] as CalendarViewMode[]).map((mode) => (
            <Button
              key={mode}
              variant={viewMode === mode ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode(mode)}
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
