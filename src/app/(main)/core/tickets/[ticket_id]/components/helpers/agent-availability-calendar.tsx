"use client";
import React, { useRef, useState, useMemo, useEffect, useCallback } from "react";
import FullCalendar from "@fullcalendar/react";
import resourceTimelinePlugin from "@fullcalendar/resource-timeline";
import interactionPlugin from "@fullcalendar/interaction";
import type { EventInput, EventContentArg, EventDropArg } from "@fullcalendar/core";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Check, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// ============ TYPES ============
interface AgentVisit {
  id: number;
  name: string;
  expected_start_time_converted: string;
  expected_end_time_converted: string;
  accept_reject: number;
  fr_status: string;
  ticket?: number;
}

interface Agent {
  agent_id: number;
  field_rep_name: string;
  rating: number;
  visits: AgentVisit[];
  group_colour?: string;
  status?: string;
}

interface AgentAvailabilityCalendarProps {
  agents: Agent[];
  selectedAgentId: string;
  selectedStart: Date | undefined;
  selectedEnd: Date | undefined;
  onAgentSelect: (agentId: string) => void;
  onTimeChange: (start: Date, end: Date) => void;
  resetKey: number;
  timezone: string;
  className?: string;
  /** When true, calendar expands to fill available height */
  expanded?: boolean;
  /** Called when the user changes view mode or navigates the calendar */
  onViewRangeChange?: (viewMode: ViewMode, anchorDate: Date) => void;
}

export type ViewMode = "day" | "3days" | "week" | "month";
type ActiveSortField = "title" | "rating";

// ============ UTILITY FUNCTIONS ============
function generateRandomColor(seed: number): string {
  const colors = [
    "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6",
    "#ec4899", "#06b6d4", "#84cc16", "#f97316", "#6366f1",
  ];
  return colors[seed % colors.length];
}

function formatTimeForDisplay(date: Date): string {
  // Format time without timezone conversion since times are already local
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours % 12 || 12;
  const displayMinutes = minutes.toString().padStart(2, '0');
  return `${displayHours}:${displayMinutes} ${ampm}`;
}

// ============ MOBILE VIEW COMPONENT ============
function MobileAgentList({
  agents,
  selectedAgentId,
  onAgentSelect,
  timezone,
}: {
  agents: Agent[];
  selectedAgentId: string;
  onAgentSelect: (agentId: string) => void;
  timezone: string;
}) {
  return (
    <div className="flex flex-col gap-2 max-h-[280px] overflow-y-auto">
      <div className="text-xs font-medium text-muted-foreground mb-1">
        Select an agent to assign
      </div>
      {agents.map((agent) => (
        <div
          key={agent.agent_id}
          onClick={() => onAgentSelect(String(agent.agent_id))}
          className={cn(
            "p-3 rounded-lg border cursor-pointer transition-colors",
            selectedAgentId === String(agent.agent_id)
              ? "border-primary bg-primary/5"
              : "border-border hover:border-primary/50"
          )}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div
                className={
                  cn(
                    "w-2 h-2 rounded-full",
                    agent.status === "away" ? "bg-red-500" : "bg-green-500"
                  )
                }
              />
              <span className="text-sm font-medium">{agent.field_rep_name}</span>
              <span className="text-xs text-muted-foreground">({agent.rating}★)</span>
            </div>
            {selectedAgentId === String(agent.agent_id) && (
              <Check className="h-4 w-4 text-primary" />
            )}
          </div>
          {agent.visits.length > 0 && (
            <div className="mt-2 text-xs text-muted-foreground">
              {agent.visits.length} visit{agent.visits.length > 1 ? "s" : ""} scheduled
              <ul className="mt-1 space-y-1">
                {agent.visits.slice(0, 2).map((visit) => (
                  <li key={visit.id} className="truncate">
                    • {visit.name}
                  </li>
                ))}
                {agent.visits.length > 2 && (
                  <li className="text-muted-foreground">+{agent.visits.length - 2} more</li>
                )}
              </ul>
            </div>
          )}
        </div>
      ))}
      {agents.length === 0 && (
        <div className="text-center py-4 text-sm text-muted-foreground">
          No agents available
        </div>
      )}
    </div>
  );
}

// ============ CUSTOM EVENT CONTENT ============
function EventContent({ eventInfo }: { eventInfo: EventContentArg }) {
  const { event } = eventInfo;
  const isPreview = event.id === "-1";
  const isAccepted = event.extendedProps?.accepted;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            className={cn(
              "px-1.5 py-0.5 text-xs truncate h-full flex items-center gap-1 rounded",
              isPreview && "border-2 border-dashed border-primary bg-primary/20",
              !isPreview && "opacity-80"
            )}
            style={{
              cursor: isPreview ? "move" : "default",
            }}
          >
            {isAccepted && <Check className="h-3 w-3 text-green-500 flex-shrink-0" />}
            <span className="truncate">{event.title}</span>
          </div>
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-[250px]">
          <div className="text-xs space-y-1">
            {event.extendedProps?.ticketId && (
              <div className="font-semibold">#{event.extendedProps.ticketId}</div>
            )}
            <div className="font-medium">{event.title}</div>
            <div className="text-muted-foreground">
              {event.start && formatTimeForDisplay(event.start)} -{" "}
              {event.end && formatTimeForDisplay(event.end)}
            </div>
            {event.extendedProps?.status && (
              <div className="text-muted-foreground">
                Status: {event.extendedProps.status}
              </div>
            )}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

// ============ MAIN COMPONENT ============
export default function AgentAvailabilityCalendar({
  agents,
  selectedAgentId,
  selectedStart,
  selectedEnd,
  onAgentSelect,
  onTimeChange,
  resetKey,
  timezone,
  className,
  expanded = false,
  onViewRangeChange,
}: AgentAvailabilityCalendarProps) {
  const calendarRef = useRef<FullCalendar>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("day");
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [isMobile, setIsMobile] = useState(false);
  
  // Sorting state - track active field and direction for each field
  const [activeSortField, setActiveSortField] = useState<ActiveSortField>("title");
  const [titleAscending, setTitleAscending] = useState(true);
  const [ratingAscending, setRatingAscending] = useState(false); // Default: high to low is more useful

  // Check for mobile viewport
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Navigate to selected date when it changes - deferred to avoid flushSync
  useEffect(() => {
    if (selectedStart && calendarRef.current) {
      const timeoutId = setTimeout(() => {
        if (calendarRef.current) {
          const calendarApi = calendarRef.current.getApi();
          calendarApi.gotoDate(selectedStart);
          setCurrentDate(selectedStart);
        }
      }, 0);
      return () => clearTimeout(timeoutId);
    }
  }, [selectedStart]);

  // Change calendar view when viewMode changes - deferred to avoid flushSync
  useEffect(() => {
    if (calendarRef.current) {
      const timeoutId = setTimeout(() => {
        if (calendarRef.current) {
          const calendarApi = calendarRef.current.getApi();
          const viewName = getViewConfigName(viewMode);
          calendarApi.changeView(viewName);
        }
      }, 0);
      return () => clearTimeout(timeoutId);
    }
  }, [viewMode]);

  // Get FullCalendar view name from viewMode
  const getViewConfigName = (mode: ViewMode): string => {
    switch (mode) {
      case "day":
        return "resourceTimelineDay";
      case "3days":
        return "resourceTimeline3Days";
      case "week":
        return "resourceTimelineWeek";
      case "month":
        return "resourceTimelineMonth";
      default:
        return "resourceTimelineDay";
    }
  };

  // Compute the resourceOrder string for FullCalendar
  const resourceOrder = useMemo(() => {
    if (activeSortField === "title") {
      return titleAscending ? "title" : "-title";
    } else {
      // Rating with title as secondary sort
      const ratingPart = ratingAscending ? "rating" : "-rating";
      const titlePart = titleAscending ? "title" : "-title";
      return `${ratingPart},${titlePart}`;
    }
  }, [activeSortField, titleAscending, ratingAscending]);

  // Transform agents to FullCalendar resources
  const resources = useMemo(() => {
    return agents.map((agent) => ({
      id: String(agent.agent_id),
      title: agent.field_rep_name,
      rating: agent.rating,
      extendedProps: {
        color: agent.status === "away" ? "#f20000" : "#00ea00", // Tailwind red-500/green-500
        displayTitle: `${agent.field_rep_name} (${agent.rating}★)`,
      },
    }));
  }, [agents]);

  // Transform visits to FullCalendar events
  // Note: expected_*_time_converted values from API already represent local timezone
  // but have an incorrect "Z" suffix. We strip it so FullCalendar treats them as local times.
  const existingEvents = useMemo(() => {
    return agents.flatMap((agent) =>
      agent.visits.map((visit) => {
        // Strip Z suffix from converted times - they're already in local timezone
        const startTime = visit.expected_start_time_converted?.replace('Z', '') || '';
        const endTime = visit.expected_end_time_converted?.replace('Z', '') || '';

        return {
          id: String(visit.id),
          title: visit.name,
          start: startTime,
          end: endTime,
          resourceId: String(agent.agent_id),
          extendedProps: {
            accepted: visit.accept_reject === 1,
            status: visit.fr_status,
            ticketId: visit.ticket,
            isExisting: true,
            // Store original times for tooltip display
            originalStart: startTime,
            originalEnd: endTime,
          },
          editable: false,
          durationEditable: false,
          resourceEditable: false,
          color: agent.group_colour || generateRandomColor(agent.agent_id),
        };
      })
    );
  }, [agents]);

  // Create preview event when all conditions are met
  const previewEvent = useMemo<EventInput | null>(() => {
    if (selectedStart && selectedEnd && selectedAgentId) {
      const agent = agents.find((a) => String(a.agent_id) === selectedAgentId);
      return {
        id: "-1",
        title: "New Visit",
        start: selectedStart,
        end: selectedEnd,
        resourceId: selectedAgentId,
        editable: true,
        durationEditable: true,
        resourceEditable: true,
        color: agent?.group_colour || generateRandomColor(parseInt(selectedAgentId) || 0),
        classNames: ["preview-event"],
      };
    }
    return null;
  }, [selectedStart, selectedEnd, selectedAgentId, agents]);

  // Combine all events
  const allEvents = useMemo<EventInput[]>(() => {
    const events: EventInput[] = [...existingEvents];
    if (previewEvent) {
      events.push(previewEvent);
    }
    return events;
  }, [existingEvents, previewEvent]);

  // Handle event drop (drag to new time/resource)
  const handleEventDrop = useCallback(
    (info: EventDropArg) => {
      // Only allow dragging the preview event
      if (info.event.id !== "-1") {
        info.revert();
        return;
      }

      const newStart = info.event.start;
      const newEnd = info.event.end;

      // Validate: cannot schedule in the past
      if (newStart && newStart < new Date()) {
        info.revert();
        toast.error("Cannot schedule visits in the past");
        return;
      }

      // Update form state
      if (newStart && newEnd) {
        onTimeChange(newStart, newEnd);
      }

      // Update agent if moved to different row
      if (info.newResource) {
        onAgentSelect(info.newResource.id);
      }
    },
    [onTimeChange, onAgentSelect]
  );

  // Handle event resize
  const handleEventResize = useCallback(
    (info: any) => {
      // Only allow resizing the preview event
      if (info.event.id !== "-1") {
        info.revert();
        return;
      }

      const newStart = info.event.start;
      const newEnd = info.event.end;

      // Validate: cannot schedule in the past
      if (newStart && newStart < new Date()) {
        info.revert();
        toast.error("Cannot schedule visits in the past");
        return;
      }

      // Update form state
      if (newStart && newEnd) {
        onTimeChange(newStart, newEnd);
      }
    },
    [onTimeChange]
  );

  // Handle resource click (select agent)
  const handleResourceClick = useCallback(
    (resourceId: string) => {
      onAgentSelect(resourceId);
    },
    [onAgentSelect]
  );

  // Navigation handlers
  const handlePrev = () => {
    if (calendarRef.current) {
      calendarRef.current.getApi().prev();
      const newDate = calendarRef.current.getApi().getDate();
      setCurrentDate(newDate);
      onViewRangeChange?.(viewMode, newDate);
    }
  };

  const handleNext = () => {
    if (calendarRef.current) {
      calendarRef.current.getApi().next();
      const newDate = calendarRef.current.getApi().getDate();
      setCurrentDate(newDate);
      onViewRangeChange?.(viewMode, newDate);
    }
  };

  const handleToday = () => {
    if (calendarRef.current) {
      calendarRef.current.getApi().today();
      const newDate = calendarRef.current.getApi().getDate();
      setCurrentDate(newDate);
      onViewRangeChange?.(viewMode, newDate);
    }
  };

  // Toggle title sort
  const handleTitleSort = useCallback(() => {
    setActiveSortField("title");
    setTitleAscending((prev) => !prev);
    // Scroll to top after sort - deferred
    setTimeout(() => {
      if (calendarRef.current) {
        const calendarApi = calendarRef.current.getApi();
        calendarApi.scrollToTime("00:00:00");
      }
    }, 50);
  }, []);

  // Toggle rating sort
  const handleRatingSort = useCallback(() => {
    setActiveSortField("rating");
    setRatingAscending((prev) => !prev);
    // Scroll to top after sort - deferred
    setTimeout(() => {
      if (calendarRef.current) {
        const calendarApi = calendarRef.current.getApi();
        calendarApi.scrollToTime("00:00:00");
      }
    }, 50);
  }, []);



  // Format current date for header
  const formatHeaderDate = () => {
    try {
      return currentDate.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: timezone || undefined,
      });
    } catch {
      return currentDate.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    }
  };

  // Show mobile view for smaller screens
  if (isMobile) {
    return (
      <MobileAgentList
        agents={agents}
        selectedAgentId={selectedAgentId}
        onAgentSelect={onAgentSelect}
        timezone={timezone}
      />
    );
  }

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {/* Calendar Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Left: Navigation */}
        <div className="flex items-center gap-1">
          {/* <Button variant="ghost" size="icon" onClick={handlePrev} className="h-7 w-7">
            <ChevronLeft className="h-4 w-4" />
          </Button> */}
          <Button variant="outline" size="sm" onClick={handleToday} className="h-7 text-xs">
            Today
          </Button>
          <Button variant="ghost" size="icon" onClick={handleNext} className="h-7 w-7">
            <ChevronRight className="h-4 w-4" />
          </Button>
          <span className="text-sm font-medium ml-2">{formatHeaderDate()}</span>
        </div>

        {/* Right: View Switcher */}
        <div className="flex items-center gap-1">
          {(["day", "3days", "week", "month"] as ViewMode[]).map((mode) => (
            <Button
              key={mode}
              variant={viewMode === mode ? "default" : "ghost"}
              size="sm"
              onClick={() => {
                setViewMode(mode);
                onViewRangeChange?.(mode, currentDate);
              }}
              className="h-7 text-xs capitalize"
            >
              {mode === "3days" ? "3 Days" : mode}
            </Button>
          ))}
        </div>
      </div>

      {/* Sorting Controls */}
      <div className="flex items-center gap-2 text-xs">
        <span className="text-muted-foreground">Sort by:</span>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleTitleSort}
                className={cn(
                  "h-6 text-xs gap-1 px-2",
                  activeSortField === "title" ? "text-foreground" : "text-muted-foreground"
                )}
              >
                {titleAscending ? (
                  <ChevronUp className="h-3 w-3" />
                ) : (
                  <ChevronDown className="h-3 w-3" />
                )}
                <span>{titleAscending ? "Name (A-Z)" : "Name (Z-A)"}</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">
              <span>{titleAscending ? "Ascending (A-Z)" : "Descending (Z-A)"}</span>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRatingSort}
                className={cn(
                  "h-6 text-xs gap-1 px-2",
                  activeSortField === "rating" ? "text-foreground" : "text-muted-foreground"
                )}
              >
                {ratingAscending ? (
                  <ChevronUp className="h-3 w-3" />
                ) : (
                  <ChevronDown className="h-3 w-3" />
                )}
                <span className={cn(
                    activeSortField === "rating" ? "text-foreground" : "text-muted-foreground"
                )}>Rating </span>
                <Star className="h-3 w-3" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="top">
              <span>{ratingAscending ? "Ascending (Low to High)" : "Descending (High to Low)"}</span>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>

      {/* Calendar Container - uses flex-1 when expanded, fixed height otherwise */}
      <div className={cn(
        "overflow-y-auto border rounded-lg",
        expanded ? "flex-1 min-h-[280px]" : "h-[280px]"
      )}>
        <FullCalendar
          ref={calendarRef}
          key={resetKey}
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
          resourceOrder={resourceOrder}
          events={allEvents}
          resourceAreaHeaderContent="Field Agents"
          resourceAreaWidth="180px"
          slotMinTime="00:00:00"
          slotMaxTime="24:00:00"
          slotDuration="01:00:00"
          slotLabelInterval="01:00:00"
          height="100%"
          headerToolbar={false}
          editable={true}
          selectable={false}
          eventDrop={handleEventDrop}
          eventResize={handleEventResize}
          eventContent={(info) => <EventContent eventInfo={info} />}
          resourceLabelContent={(info) => (
            <div
              className={cn(
                "flex items-center gap-2 cursor-pointer hover:bg-muted/50 px-2 py-1 rounded transition-colors",
                selectedAgentId === info.resource.id && "bg-primary/10"
              )}
              onClick={() => handleResourceClick(info.resource.id)}
            >
              <div
                className="w-2 h-2 rounded-full flex-shrink-0"
                style={{ backgroundColor: info.resource.extendedProps?.color }}
              />
              <span className="text-xs truncate">
                {info.resource.extendedProps?.displayTitle || info.resource.title}
              </span>
            </div>
          )}
          eventDidMount={(info) => {
            // Add visual styling for locked events
            if (info.event.id !== "-1") {
              info.el.style.opacity = "0.7";
              info.el.style.cursor = "default";
            }
          }}
          nowIndicator={true}
          timeZone="local"
        />
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded border-2 border-dashed border-primary bg-primary/20" />
          <span>New Visit (Draggable)</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded bg-muted-foreground opacity-100" />
          <span>Existing Visit (Locked)</span>
        </div>
      </div>
    </div>
  );
}
