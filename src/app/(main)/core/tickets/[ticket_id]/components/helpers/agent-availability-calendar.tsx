"use client";
import React, { useRef, useState, useMemo, useEffect, useCallback } from "react";
import FullCalendar from "@fullcalendar/react";
import resourceTimelinePlugin from "@fullcalendar/resource-timeline";
import interactionPlugin from "@fullcalendar/interaction";
import type { EventInput, EventContentArg, EventDropArg } from "@fullcalendar/core";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, ArrowUpDown, Check, Calendar as CalendarIcon } from "lucide-react";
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
}

type ViewMode = "day" | "3days" | "week" | "month";
type SortField = "name" | "rating";
type SortDirection = "asc" | "desc";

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
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: agent.group_colour || generateRandomColor(agent.agent_id) }}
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
}: AgentAvailabilityCalendarProps) {
  const calendarRef = useRef<FullCalendar>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("day");
  const [sortField, setSortField] = useState<SortField>("name");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [isMobile, setIsMobile] = useState(false);

  // Check for mobile viewport
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Navigate to selected date when it changes
  useEffect(() => {
    if (selectedStart && calendarRef.current) {
      const calendarApi = calendarRef.current.getApi();
      calendarApi.gotoDate(selectedStart);
      setCurrentDate(selectedStart);
    }
  }, [selectedStart]);

  // Change calendar view when viewMode changes
  useEffect(() => {
    if (calendarRef.current) {
      const calendarApi = calendarRef.current.getApi();
      const viewName = getViewConfigName(viewMode);
      calendarApi.changeView(viewName);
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

  // Transform agents to FullCalendar resources
  const resources = useMemo(() => {
    return agents.map((agent) => ({
      id: String(agent.agent_id),
      title: `${agent.field_rep_name} (${agent.rating}★)`,
      rating: agent.rating,
      name: agent.field_rep_name,
      color: agent.group_colour || generateRandomColor(agent.agent_id),
    }));
  }, [agents]);

  // Sort resources
  const sortedResources = useMemo(() => {
    return [...resources].sort((a, b) => {
      if (sortField === "name") {
        return sortDirection === "asc"
          ? a.name.localeCompare(b.name)
          : b.name.localeCompare(a.name);
      }
      return sortDirection === "asc"
        ? a.rating - b.rating
        : b.rating - a.rating;
    });
  }, [resources, sortField, sortDirection]);

  // Refetch resources when sort changes
  useEffect(() => {
    if (calendarRef.current) {
      const calendarApi = calendarRef.current.getApi();
      // Remove all resources and re-add in sorted order
      const allResources = calendarApi.getResources();
      allResources.forEach((r) => r.remove());
      sortedResources.forEach((resource) => {
        calendarApi.addResource(resource);
      });
    }
  }, [sortField, sortDirection, sortedResources]);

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
      setCurrentDate(calendarRef.current.getApi().getDate());
    }
  };

  const handleNext = () => {
    if (calendarRef.current) {
      calendarRef.current.getApi().next();
      setCurrentDate(calendarRef.current.getApi().getDate());
    }
  };

  const handleToday = () => {
    if (calendarRef.current) {
      calendarRef.current.getApi().today();
      setCurrentDate(calendarRef.current.getApi().getDate());
    }
  };

  // Toggle sort
  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };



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
    <div className="flex flex-col gap-3">
      {/* Calendar Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Left: Navigation */}
        <div className="flex items-center gap-1">
          <Button variant="outline" size="sm" onClick={handleToday} className="h-7 text-xs">
            Today
          </Button>
          <Button variant="ghost" size="icon" onClick={handlePrev} className="h-7 w-7">
            <ChevronLeft className="h-4 w-4" />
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
              onClick={() => setViewMode(mode)}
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
        <Button
          variant="ghost"
          size="sm"
          onClick={() => toggleSort("name")}
          className={cn(
            "h-6 text-xs gap-1",
            sortField === "name" ? "text-primary" : "text-muted-foreground"
          )}
        >
          Name
          <ArrowUpDown className="h-3 w-3" />
          {sortField === "name" && (
            <span className="text-[10px]">{sortDirection === "asc" ? "↑" : "↓"}</span>
          )}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => toggleSort("rating")}
          className={cn(
            "h-6 text-xs gap-1",
            sortField === "rating" ? "text-primary" : "text-muted-foreground"
          )}
        >
          Rating
          <ArrowUpDown className="h-3 w-3" />
          {sortField === "rating" && (
            <span className="text-[10px]">{sortDirection === "asc" ? "↑" : "↓"}</span>
          )}
        </Button>
      </div>

      {/* Calendar Container */}
      <div className="h-[280px] overflow-y-auto border rounded-lg">
        <FullCalendar
          ref={calendarRef}
          key={`${resetKey}-${sortField}-${sortDirection}`}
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
          resources={sortedResources}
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
              <span className="text-xs truncate">{info.resource.title}</span>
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
          <div className="w-3 h-3 rounded bg-muted opacity-70" />
          <span>Existing Visit (Locked)</span>
        </div>
        <div className="flex items-center gap-1">
          <Check className="h-3 w-3 text-green-500" />
          <span>Accepted</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-0.5 h-3 bg-red-500" />
          <span>Current Time</span>
        </div>
      </div>
    </div>
  );
}
