"use client";

import React, { useState, useEffect } from "react";
import { Draggable } from "@fullcalendar/interaction";
import { cn } from "@/lib/utils";
import { formatDisplayDate, formatDisplayTime } from "../../lib/calendar-utils";
import {
  CalendarClock,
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
}

// ============ Priority Config ============

const getCardPriority = (priority: string) => {
  const p = priority?.toLowerCase() || "";
  if (p.includes("critical"))
    return {
      label: "Critical",
      bg: "bg-red-50 dark:bg-red-950/40",
      text: "text-red-700 dark:text-red-400",
      border: "border-red-200 dark:border-red-800",
      dot: "bg-red-500",
      accent: "border-l-red-500",
      pulse: true,
    };
  if (p.includes("urgent"))
    return {
      label: "Urgent",
      bg: "bg-rose-50 dark:bg-rose-950/40",
      text: "text-rose-700 dark:text-rose-400",
      border: "border-rose-200 dark:border-rose-800",
      dot: "bg-rose-500",
      accent: "border-l-rose-500",
      pulse: true,
    };
  if (p.includes("high"))
    return {
      label: "High",
      bg: "bg-orange-50 dark:bg-orange-950/40",
      text: "text-orange-700 dark:text-orange-400",
      border: "border-orange-200 dark:border-orange-800",
      dot: "bg-orange-500",
      accent: "border-l-orange-500",
      pulse: false,
    };
  if (p.includes("medium"))
    return {
      label: "Medium",
      bg: "bg-blue-50 dark:bg-blue-950/40",
      text: "text-blue-700 dark:text-blue-400",
      border: "border-blue-200 dark:border-blue-800",
      dot: "bg-blue-500",
      accent: "border-l-blue-500",
      pulse: false,
    };
  return {
    label: "Low",
    bg: "bg-slate-50 dark:bg-slate-900/40",
    text: "text-slate-600 dark:text-slate-400",
    border: "border-slate-200 dark:border-slate-700",
    dot: "bg-slate-400",
    accent: "border-l-slate-400",
    pulse: false,
  };
};

// ============ Consolidated Metrics Card ============

const METRICS_CONFIG = [
  { key: "upcoming_visits" as const, label: "Upcoming" },
  { key: "unassigned_tickets" as const, label: "Unassigned" },
  { key: "overdue_tickets" as const, label: "Overdue" },
  { key: "high_priority_tickets" as const, label: "High Priority" },
] as const;

function MetricsCard({ counts }: { counts: OverviewCounts }) {
  return (
    <div className="rounded-xl border bg-card overflow-hidden">
      <div className="grid grid-cols-2">
        {METRICS_CONFIG.map((m, i) => (
          <div
            key={m.key}
            className={cn(
              "relative flex flex-col items-center justify-center py-2.5 sm:py-3.5 px-2 sm:px-3 transition-colors hover:bg-accent/40",
              i % 2 === 0 && "border-r border-border",
              i < 2 && "border-b border-border",
            )}
          >
            <span className="text-lg sm:text-xl font-semibold tabular-nums tracking-tight">
              {counts[m.key]}
            </span>
            <span className="text-[10px] sm:text-[12px] tracking-normal text-muted-foreground font-medium">
              {m.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// // ============ Visit Card (Upcoming Work Orders) ============

// function VisitCard({ visit }: { visit: UpcomingVisit }) {
//   const priority = getCardPriority(visit.priority);

//   return (
//     <div
//       className={cn(
//         "group relative rounded-xl border border-l-[3px] bg-card overflow-hidden",
//         "transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 cursor-pointer",
//         priority.accent,
//       )}
//     >
//       <div className="p-4 space-y-3">
//         {/* Header: Ticket ID + Priority Badge */}
//         <div className="flex items-center justify-between gap-2">
//           <div className="flex items-center gap-1 bg-muted/80 rounded-lg px-2.5 py-1">
//             <Ticket className="h-3.5 w-3.5 text-muted-foreground" />
//             <span className="text-sm font-bold text-foreground">#{visit.ticket_id}</span>
//           </div>
//           <Badge
//             variant="outline"
//             className={cn(
//               "text-[10px] px-2.5 py-1 rounded-full font-semibold border gap-1.5",
//               priority.bg, priority.text, priority.border,
//             )}
//           >
//             <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", priority.dot, priority.pulse && "animate-pulse")} />
//             {priority.label}
//           </Badge>
//         </div>

//         {/* Customer */}
//         <div className="flex items-center gap-2.5">
//           <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0 ring-1 ring-primary/5">
//             <User className="h-3.5 w-3.5 text-primary" />
//           </div>
//           <span className="text-sm font-semibold text-foreground truncate">{visit.customer_name}</span>
//         </div>

//         {/* Address */}
//         {visit.address && (
//           <div className="flex items-start gap-2 text-xs text-muted-foreground pl-0.5">
//             <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5 text-muted-foreground/60" />
//             <span className="line-clamp-2 leading-relaxed">{visit.address}</span>
//           </div>
//         )}

//         {/* Footer: Date & Time */}
//         <div className="flex items-center gap-2 pt-2.5 border-t border-border/50">
//           <CalendarDays className="h-3 w-3 text-muted-foreground/50" />
//           <span className="text-[11px] text-muted-foreground font-medium">{formatDisplayDate(visit.created_at)}</span>
//           <span className="text-muted-foreground/30 text-[10px]">&middot;</span>
//           <span className="text-[11px] text-muted-foreground font-medium">{formatDisplayTime(visit.created_at)}</span>
//         </div>
//       </div>
//     </div>
//   );
// }

function VisitCard({ visit }: { visit: UpcomingVisit }) {
  const priority = getCardPriority(visit.priority);

  return (
    <div
      className={cn(
        "group relative rounded-2xl bg-card overflow-hidden cursor-pointer",
        "border border-border/60",
        "transition-all duration-300 hover:shadow-xl hover:-translate-y-1",
        "shadow-sm"
      )}
    >
      {/* Colored left strip */}
      <div className={cn("absolute left-0 top-0 bottom-0 w-[3px]", priority.dot.replace("bg-", "bg-"))} />

      {/* Top row: Rotated ticket icon + Priority badge */}
      <div className="flex items-center justify-between px-3 sm:px-4 pt-3 sm:pt-4 pb-2 sm:pb-3">
        <div className="flex items-center gap-2">
          <div className={cn(
            "h-8 w-8 rounded-lg flex items-center justify-center shrink-0",
            "bg-muted/70 ring-1 ring-border/50"
          )}>
            <Ticket
              className="h-5 w-5 text-muted-foreground"
              style={{ transform: "rotate(-45deg)" }}
            />
          </div>
          <span className="text-xs font-bold text-muted-foreground tracking-widest uppercase">
            #{visit.ticket_id}
          </span>
        </div>

        <Badge
          variant="outline"
          className={cn(
            "text-[10px] px-2.5 py-1 rounded-full font-semibold border gap-1.5 flex items-center",
            priority.bg, priority.text, priority.border,
          )}
        >
          <span className={cn(
            "h-1.5 w-1.5 rounded-full shrink-0",
            priority.dot,
            priority.pulse && "animate-pulse"
          )} />
          {priority.label}
        </Badge>
      </div>

      {/* Divider */}
      <div className="mx-3 sm:mx-4 border-t border-dashed border-border/80" />

      {/* Body */}
      <div className="px-3 sm:px-4 pt-2 sm:pt-3 pb-3 sm:pb-4 space-y-3">

        {/* Customer */}
        <div className="flex items-center gap-2.5">
          <div className={cn(
            "h-8 w-8 rounded-full flex items-center justify-center shrink-0",
            "bg-primary/10 ring-2 ring-primary/10"
          )}>
            <User className="h-3.5 w-3.5 text-primary" />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] text-muted-foreground/60 uppercase tracking-wider font-medium leading-none mb-0.5">
              Customer
            </p>
            <p className="text-xs sm:text-sm font-semibold text-foreground truncate leading-tight">
              {visit.customer_name}
            </p>
          </div>
        </div>

        {/* Address */}
        {visit.address && (
          <div className={cn(
            "flex items-start gap-2.5 rounded-lg px-2.5 py-2",
            "bg-muted/40 border border-border/30"
          )}>
            <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5 text-muted-foreground/50" />
            <span className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
              {visit.address}
            </span>
          </div>
        )}

        {/* Footer: Date & Time */}
        <div className={cn(
          "flex items-center gap-1.5 pt-1 flex-wrap text-xs sm:text-sm"
        )}>
          <CalendarDays className="h-3 w-3 text-muted-foreground/40 shrink-0" />
          <span className="text-[11px] text-muted-foreground/70 font-medium tabular-nums">
            {formatDisplayDate(visit.created_at)}
          </span>
          <span className="text-muted-foreground/25 select-none">·</span>
          <span className="text-[11px] text-muted-foreground/70 font-medium tabular-nums">
            {formatDisplayTime(visit.created_at)}
          </span>
        </div>
      </div>
    </div>
  );
}

// ============ Unassigned Ticket Card ============

function UnassignedTicketCard({ ticket }: { ticket: UnassignedTicket }) {
  const priority = getCardPriority(ticket.priority);

  return (
    <div
      className={cn(
        "draggable-ticket group relative rounded-xl border border-l-[3px] bg-card overflow-hidden",
        "transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 cursor-grab active:cursor-grabbing active:shadow-lg",
        priority.accent,
      )}
      data-ticket={JSON.stringify(ticket)}
    >
      <div className="p-3 sm:p-4 space-y-3">
        {/* Header: Drag handle + Ticket ID + Priority */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <GripVertical className="h-4 w-4 text-muted-foreground/30 group-hover:text-muted-foreground/60 transition-colors shrink-0" />
            <div className="flex items-center gap-1 bg-muted/80 rounded-lg px-2.5 py-1 min-w-0">
              <Ticket className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              <span className="text-xs sm:text-sm font-bold text-foreground truncate">#{ticket.ticket_id}</span>
            </div>
          </div>
          <Badge
            variant="outline"
            className={cn(
              "text-[10px] px-2.5 py-1 rounded-full font-semibold border gap-1.5 shrink-0",
              priority.bg, priority.text, priority.border,
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", priority.dot, priority.pulse && "animate-pulse")} />
            {priority.label}
          </Badge>
        </div>

        {/* Customer + Status */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center shrink-0 ring-1 ring-primary/5">
              <User className="h-3.5 w-3.5 text-primary" />
            </div>
            <span className="text-xs sm:text-sm font-semibold text-foreground truncate">{ticket.customer_name}</span>
          </div>
          <Badge
            variant="outline"
            className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800 shrink-0"
          >
            {ticket.status}
          </Badge>
        </div>

        {/* Location */}
        <div className="flex items-start gap-2 text-xs text-muted-foreground">
          <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5 text-muted-foreground/60" />
          <span className="line-clamp-2 leading-relaxed">
            {[ticket.location_name, ticket.city, ticket.state].filter(Boolean).join(", ")}
          </span>
        </div>

        {/* Footer: Date & Time */}
        <div className="flex items-center gap-2 pt-2.5 border-t border-border/50 flex-wrap text-xs sm:text-sm">
          <CalendarDays className="h-3 w-3 text-muted-foreground/50 shrink-0" />
          <span className="text-[11px] text-muted-foreground font-medium tabular-nums">{formatDisplayDate(ticket.created_at)}</span>
          <span className="text-muted-foreground/30 text-[10px]">·</span>
          <span className="text-[11px] text-muted-foreground font-medium tabular-nums">{formatDisplayTime(ticket.created_at)}</span>
        </div>
      </div>
    </div>
  );
}

// ============ Empty State ============

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <div className="rounded-2xl bg-muted/50 p-4 mb-3">
        <CalendarClock className="h-5 w-5 text-muted-foreground/40" />
      </div>
      <p className="text-xs text-muted-foreground/60 max-w-[200px] leading-relaxed">{message}</p>
    </div>
  );
}

// ============ Main Component ============

// ============ Skeleton Components ============

function MetricsCardSkeleton() {
  return (
    <div className="rounded-xl border bg-card overflow-hidden">
      <div className="grid grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className={cn(
              "flex flex-col items-center justify-center py-3.5 px-3",
              i % 2 === 0 && "border-r border-border",
              i < 2 && "border-b border-border",
            )}
          >
            <Skeleton className="h-7 w-8 rounded-md" />
            <Skeleton className="h-3 w-14 rounded-sm" />
          </div>
        ))}
      </div>
    </div>
  );
}

function CardSkeleton({ showDragHandle }: { showDragHandle?: boolean }) {
  return (
    <div className="rounded-xl border border-l-[3px] border-l-muted bg-card p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          {showDragHandle && <Skeleton className="h-4 w-4 rounded" />}
          <Skeleton className="h-6 w-20 rounded-lg" />
        </div>
        <Skeleton className="h-5 w-16 rounded-full" />
      </div>
      <div className="flex items-center gap-2.5">
        <Skeleton className="h-7 w-7 rounded-full" />
        <Skeleton className="h-4 w-24 rounded-md" />
      </div>
      <div className="flex items-start gap-2">
        <Skeleton className="h-3.5 w-3.5 rounded shrink-0 mt-0.5" />
        <Skeleton className="h-8 w-full rounded-md" />
      </div>
      <div className="pt-2.5 border-t border-border/50">
        <Skeleton className="h-3 w-36 rounded-sm" />
      </div>
    </div>
  );
}

export function OverviewPanel({ counts, upcomingVisits, unassignedTickets, isLoading }: OverviewPanelProps) {
  const [activeTab, setActiveTab] = useState("upcoming");

  // Initialize FullCalendar Draggable on document.body so it survives any
  // React re-renders / tab toggles. itemSelector scopes it to .draggable-ticket elements.
  useEffect(() => {
    const draggable = new Draggable(document.body, {
      itemSelector: ".draggable-ticket",
      eventData(eventEl) {
        try {
          const ticket = JSON.parse(eventEl.getAttribute("data-ticket") || "{}");
          return {
            title: `#${ticket.ticket_id} – ${ticket.customer_name || "Ticket"}`,
            duration: "02:00",
            create: true,
            extendedProps: { ticketData: ticket },
          };
        } catch {
          return { title: "Ticket", duration: "02:00" };
        }
      },
    });
    return () => draggable.destroy();
  }, []); // only once on mount — event delegation handles dynamic children

  return (
    <div className="flex flex-col h-full rounded-xl border bg-card/50 backdrop-blur-sm overflow-hidden">
      {/* Header */}
      <div className="px-2 sm:px-4 pt-3 sm:pt-4 pb-2 sm:pb-3">
        <h2 className="text-sm sm:text-base font-semibold tracking-tight">Today&apos;s Overview</h2>
      </div>

      {/* Consolidated Metrics */}
      <div className="px-2 sm:px-4 pb-2 sm:pb-3">
        {isLoading ? <MetricsCardSkeleton /> : <MetricsCard counts={counts} />}
      </div>

      {/* Tabs */}
      <div className="px-0 relative z-10 border-b border-border">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full grid grid-cols-2 relative z-10 h-auto gap-0 bg-transparent p-0 rounded-none">
            <TabsTrigger 
              value="upcoming" 
              className="text-[11px] sm:text-sm flex items-center justify-center gap-1 sm:gap-2 h-auto py-3 px-1.5 sm:px-4 cursor-pointer rounded-none font-medium transition-all border-b-2 border-b-transparent data-[state=active]:border-b-primary data-[state=active]:text-primary data-[state=active]:bg-transparent hover:bg-muted/50 relative overflow-hidden"
            >
              <span className="truncate">Upcoming Work Orders</span>
            </TabsTrigger>
            <TabsTrigger 
              value="unassigned" 
              className="text-[11px] sm:text-sm flex items-center justify-center gap-1 sm:gap-2 h-auto py-3 px-1.5 sm:px-4 cursor-pointer rounded-none font-medium transition-all border-b-2 border-b-transparent data-[state=active]:border-b-primary data-[state=active]:text-primary data-[state=active]:bg-transparent hover:bg-muted/50 relative overflow-hidden"
            >
              <span className="truncate">Unassigned Tickets</span>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Scrollable Card List — both panels always in DOM for Draggable; hidden via CSS */}
      <div className="flex-1 overflow-y-auto px-2 sm:px-4 py-3 sm:py-4">
        <div className={activeTab !== "upcoming" ? "hidden" : "space-y-2"}>
          {isLoading ? (
            <>
              <CardSkeleton />
              <CardSkeleton />
            </>
          ) : upcomingVisits.length === 0 ? (
            <EmptyState message="No upcoming work orders for this period" />
          ) : (
            upcomingVisits.map((visit) => (
              <VisitCard key={visit.ticket_id} visit={visit} />
            ))
          )}
        </div>

        <div className={cn("space-y-2", activeTab !== "unassigned" && "hidden")}>
          {isLoading ? (
            <>
              <CardSkeleton showDragHandle />
              <CardSkeleton showDragHandle />
            </>
          ) : unassignedTickets.length === 0 ? (
            <EmptyState message="No unassigned tickets for this period" />
          ) : (
            unassignedTickets.map((ticket) => (
              <UnassignedTicketCard key={ticket.ticket_id} ticket={ticket} />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
