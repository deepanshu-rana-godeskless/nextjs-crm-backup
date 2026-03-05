"use client";

import React, { useState, useEffect } from "react";
import { Draggable } from "@fullcalendar/interaction";
import { cn } from "@/lib/utils";
import { getPriorityStyle, formatDisplayDate, formatDisplayTime } from "../../lib/calendar-utils";
import {
  CalendarClock,
  AlertTriangle,
  Clock,
  Flame,
  User,
  MapPin,
  CalendarDays,
  Ticket,
  GripVertical,
} from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { OverviewCounts, UpcomingVisit, UnassignedTicket } from "../../types/calendar";

// ============ Types ============

interface OverviewPanelProps {
  counts: OverviewCounts;
  upcomingVisits: UpcomingVisit[];
  unassignedTickets: UnassignedTicket[];
  isLoading?: boolean;
  visitTimeInterval?: number; // in minutes
}

// ============ Metric Card ============

function MetricCard({
  count,
  label,
  icon: Icon,
  accentColor,
}: {
  count: number;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  accentColor: string;
}) {
  return (
    <div className={cn(
      "relative rounded-xl border bg-card p-3.5 flex flex-col items-center justify-center gap-1 overflow-hidden transition-colors hover:bg-accent/30",
    )}>
      <div className={cn("absolute top-0 left-0 right-0 h-0.5", accentColor)} />
      <Icon className="h-3.5 w-3.5 text-muted-foreground" />
      <span className="text-2xl font-bold tracking-tight">{count}</span>
      <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium text-center leading-tight">
        {label}
      </span>
    </div>
  );
}

// ============ Visit Card (Upcoming Work Orders) ============

function VisitCard({ visit }: { visit: UpcomingVisit }) {
  const style = getPriorityStyle(visit.priority);

  return (
    <div className={cn(
      "rounded-xl border bg-card p-3.5 space-y-2.5 transition-all hover:shadow-md hover:border-primary/20 cursor-pointer group",
    )}>
      {/* Header: Ticket ID + Priority */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Ticket className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-xs font-bold text-foreground">#{visit.ticket_id}</span>
        </div>
        <Badge
          variant="outline"
          className={cn("text-[10px] px-2 py-0.5 rounded-full font-medium border", style.bg, style.text, style.border)}
        >
          <div className={cn("w-1.5 h-1.5 rounded-full mr-1.5", style.dot)} />
          {visit.priority}
        </Badge>
      </div>

      {/* Customer */}
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <User className="h-3 w-3 shrink-0 text-muted-foreground/70" />
        <span className="truncate font-medium text-foreground/80">{visit.customer_name}</span>
      </div>

      {/* Address */}
      {visit.address && (
        <div className="flex items-start gap-2 text-xs text-muted-foreground">
          <MapPin className="h-3 w-3 shrink-0 mt-0.5 text-muted-foreground/70" />
          <span className="line-clamp-2 leading-relaxed">{visit.address}</span>
        </div>
      )}

      {/* Date */}
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <CalendarDays className="h-3 w-3 shrink-0 text-muted-foreground/70" />
        <span>{formatDisplayDate(visit.created_at)}</span>
        <span className="text-muted-foreground/40">·</span>
        <span>{formatDisplayTime(visit.created_at)}</span>
      </div>
    </div>
  );
}

// ============ Unassigned Ticket Card ============

function UnassignedTicketCard({ ticket }: { ticket: UnassignedTicket }) {
  const style = getPriorityStyle(ticket.priority);

  return (
    <div
      className={cn(
        "draggable-ticket rounded-xl border bg-card p-3.5 space-y-2.5 transition-all hover:shadow-md hover:border-primary/20 cursor-grab active:cursor-grabbing group",
      )}
      data-ticket={JSON.stringify(ticket)}
    >
      {/* Header: Ticket ID + Priority + Drag handle */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <GripVertical className="h-3.5 w-3.5 text-muted-foreground/40 group-hover:text-muted-foreground transition-colors" />
          <Ticket className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-xs font-bold text-foreground">#{ticket.ticket_id}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Badge
            variant="outline"
            className={cn("text-[10px] px-2 py-0.5 rounded-full font-medium border", style.bg, style.text, style.border)}
          >
            <div className={cn("w-1.5 h-1.5 rounded-full mr-1.5", style.dot)} />
            {ticket.priority}
          </Badge>
        </div>
      </div>

      {/* Customer + Status */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <User className="h-3 w-3 shrink-0 text-muted-foreground/70" />
          <span className="truncate font-medium text-foreground/80">{ticket.customer_name}</span>
        </div>
        <Badge variant="outline" className="text-[10px] px-1.5 py-0 rounded-full font-medium bg-green-50 text-green-700 border-green-200 dark:bg-green-950/40 dark:text-green-400 dark:border-green-800">
          {ticket.status}
        </Badge>
      </div>

      {/* Location */}
      <div className="flex items-start gap-2 text-xs text-muted-foreground">
        <MapPin className="h-3 w-3 shrink-0 mt-0.5 text-muted-foreground/70" />
        <span className="line-clamp-2 leading-relaxed">
          {[ticket.location_name, ticket.city, ticket.state].filter(Boolean).join(", ")}
        </span>
      </div>

      {/* Date */}
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <CalendarDays className="h-3 w-3 shrink-0 text-muted-foreground/70" />
        <span>{formatDisplayDate(ticket.created_at)}</span>
        <span className="text-muted-foreground/40">·</span>
        <span>{formatDisplayTime(ticket.created_at)}</span>
      </div>
    </div>
  );
}

// ============ Empty State ============

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      <div className="rounded-full bg-muted p-3 mb-3">
        <CalendarClock className="h-5 w-5 text-muted-foreground" />
      </div>
      <p className="text-xs text-muted-foreground">{message}</p>
    </div>
  );
}

// ============ Main Component ============

// ============ Skeleton Metric Card ============

function MetricCardSkeleton() {
  return (
    <div className="relative rounded-xl border bg-card p-3.5 flex flex-col items-center justify-center gap-1.5 overflow-hidden">
      <Skeleton className="absolute top-0 left-0 right-0 h-0.5" />
      <Skeleton className="h-3.5 w-3.5 rounded-full" />
      <Skeleton className="h-7 w-10 rounded-md" />
      <Skeleton className="h-3 w-16 rounded-sm" />
    </div>
  );
}

export function OverviewPanel({ counts, upcomingVisits, unassignedTickets, isLoading, visitTimeInterval = 120 }: OverviewPanelProps) {
  const [activeTab, setActiveTab] = useState("upcoming");

  // Initialize FullCalendar Draggable on document.body so it survives any
  // React re-renders / tab toggles. itemSelector scopes it to .draggable-ticket elements.
  useEffect(() => {
    const hours = Math.floor(visitTimeInterval / 60);
    const minutes = visitTimeInterval % 60;
    const durationStr = hours > 0 ? `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}` : `00:${minutes.toString().padStart(2, "0")}`;
    
    const draggable = new Draggable(document.body, {
      itemSelector: ".draggable-ticket",
      eventData(eventEl) {
        try {
          const ticket = JSON.parse(eventEl.getAttribute("data-ticket") || "{}");
          return {
            title: `#${ticket.ticket_id} – ${ticket.customer_name || "Ticket"}`,
            duration: durationStr,
            create: true,
            extendedProps: { ticketData: ticket },
          };
        } catch {
          return { title: "Ticket", duration: durationStr };
        }
      },
    });
    return () => draggable.destroy();
  }, [visitTimeInterval]); // only once on mount — event delegation handles dynamic children

  return (
    <div className="flex flex-col h-full rounded-xl border bg-card/50 backdrop-blur-sm overflow-hidden">
      {/* Header */}
      <div className="px-4 pt-4 pb-2">
        <h2 className="text-base font-semibold tracking-tight">Today&apos;s Overview</h2>
      </div>

      {/* Metrics Grid */}
      <div className="px-4 pb-3">
        <div className="grid grid-cols-2 gap-2">
          {isLoading ? (
            <>
              <MetricCardSkeleton />
              <MetricCardSkeleton />
              <MetricCardSkeleton />
              <MetricCardSkeleton />
            </>
          ) : (
            <>
              <MetricCard count={counts.upcoming_visits} label="Upcoming Visits" icon={CalendarClock} accentColor="bg-blue-500" />
              <MetricCard count={counts.unassigned_tickets} label="Unassigned" icon={AlertTriangle} accentColor="bg-amber-500" />
              <MetricCard count={counts.overdue_tickets} label="Overdue" icon={Clock} accentColor="bg-red-500" />
              <MetricCard count={counts.high_priority_tickets} label="High Priority" icon={Flame} accentColor="bg-purple-500" />
            </>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="px-4 pb-2">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full grid grid-cols-2">
            <TabsTrigger value="upcoming" className="text-xs">
              UWO
              {upcomingVisits.length > 0 && (
                <Badge variant="secondary" className="ml-1.5 text-[9px] px-1.5 py-0 min-w-[18px] h-[16px]">
                  {upcomingVisits.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="unassigned" className="text-xs">
              UT
              {unassignedTickets.length > 0 && (
                <Badge variant="secondary" className="ml-1.5 text-[9px] px-1.5 py-0 min-w-[18px] h-[16px]">
                  {unassignedTickets.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Scrollable Ticket List — both panels always in DOM for Draggable; hidden via CSS */}
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        <div className="space-y-2">
          <div className={activeTab !== "upcoming" ? "hidden" : undefined}>
            {upcomingVisits.length === 0 ? (
              <EmptyState message="No upcoming work orders for this period" />
            ) : (
              upcomingVisits.map((visit) => (
                <VisitCard key={visit.ticket_id} visit={visit} />
              ))
            )}
          </div>

          <div
            className={cn("space-y-2", activeTab !== "unassigned" && "hidden")}
          >
            {unassignedTickets.length === 0 ? (
              <EmptyState message="No unassigned tickets for this period" />
            ) : (
              unassignedTickets.map((ticket) => (
                <UnassignedTicketCard key={ticket.ticket_id} ticket={ticket} />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
