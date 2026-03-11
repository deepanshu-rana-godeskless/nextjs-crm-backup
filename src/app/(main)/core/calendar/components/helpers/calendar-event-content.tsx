"use client";

import React from "react";
import type { EventContentArg } from "@fullcalendar/core";
import { cn } from "@/lib/utils";
import { getPriorityDot } from "../../lib/calendar-utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { MapPin, Clock, Ticket, User, Zap } from "lucide-react";

/** Format a FullCalendar Date using UTC fields.
 *  FC stores floating times (Z-stripped) as UTC internally when no
 *  timezone plugin is installed, so getUTCHours/Minutes = display time. */
function fmtTime(d: Date): string {
  const h = d.getUTCHours();
  const m = d.getUTCMinutes();
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, "0")} ${ampm}`;
}

export function CalendarEventContent({ eventInfo }: { eventInfo: EventContentArg }) {
  const { event } = eventInfo;
  const ext = event.extendedProps || {};

  const priorityStyles = {
    critical: { chip: "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-800", dot: "bg-red-500" },
    high: { chip: "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/40 dark:text-orange-400 dark:border-orange-800", dot: "bg-orange-500" },
    medium: { chip: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-800", dot: "bg-blue-500" },
    low: { chip: "bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-900/40 dark:text-slate-400 dark:border-slate-700", dot: "bg-slate-400" },
  };

  const priorityKey = (ext.priority?.toLowerCase() ?? "") as keyof typeof priorityStyles;
  const pStyle = priorityStyles[priorityKey] ?? priorityStyles.low;

  const isHighPriority = ["critical", "high"].includes(priorityKey);

  // Check if this is an unscheduled ticket being dragged (has ticketData)
  // vs a scheduled visit from the API (no ticketData)
  const isUnscheduled = !!ext.ticketData;

  // Pill component (shown for both scheduled and unscheduled)
  const pill = (
    <div className="flex items-center gap-1.5 px-2 py-0.5 h-full min-w-0 rounded-sm">
      <div className={cn("w-1.5 h-1.5 rounded-full shrink-0", getPriorityDot(ext.priority))} />
      <span className="text-[11px] font-medium truncate text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.3)]">
        {event.title?.replace("Work Order: ", "") || "Visit"}
      </span>
    </div>
  );

  // For unscheduled tickets, show pill only (no tooltip)
  if (isUnscheduled) {
    return pill;
  }

  // For scheduled visits, show pill with tooltip
  return (
    <TooltipProvider delayDuration={200}>
      <Tooltip>
        <TooltipTrigger asChild>
          {pill}
        </TooltipTrigger>

        {/* ── Tooltip popover ── */}
        <TooltipContent
          side="top"
          sideOffset={8}
          className="p-0 rounded-2xl border border-border/60 shadow-2xl bg-card overflow-hidden w-[280px] [&>svg]:hidden"
        >
          {/* Header */}
          <div className="px-4 pt-4 pb-3 bg-muted/40 border-b border-border/50 space-y-2.5">
            {/* Ticket ID + Priority */}
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 bg-muted rounded-lg px-2 py-1">
                <Ticket
                  className="h-3 w-3 text-muted-foreground"
                  style={{ transform: "rotate(45deg)" }}
                />
                <span className="text-[11px] font-bold text-foreground tabular-nums">
                  #{ext.ticketId}
                </span>
              </div>
              <div className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold border",
                pStyle.chip,
              )}>
                <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", pStyle.dot, isHighPriority && "animate-pulse")} />
                {ext.priority}
              </div>
            </div>

            {/* Title */}
            <p className="text-sm font-black text-foreground tracking-tight leading-snug">
              {event.title?.replace("Work Order: ", "") || "Visit"}
            </p>
          </div>

          {/* Body */}
          <div className="px-4 py-3 space-y-2">

            {/* Customer */}
            {ext.customerName && (
              <div className="flex items-center gap-2.5">
                <div className="h-6 w-6 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                  <User className="h-3 w-3 text-primary" />
                </div>
                <div className="min-w-0">
                  <p className="text-[9px] uppercase tracking-widest text-muted-foreground font-medium">Customer</p>
                  <p className="text-xs font-semibold text-foreground truncate">{ext.customerName}</p>
                </div>
              </div>
            )}

            {/* Address */}
            {ext.address && (
              <div className="flex items-start gap-2 rounded-lg bg-muted/40 border border-border/40 px-2.5 py-2">
                <MapPin className="h-3 w-3 text-muted-foreground/50 shrink-0 mt-0.5" />
                <p className="text-[11px] text-muted-foreground leading-relaxed">{ext.address}</p>
              </div>
            )}

            {/* Time + meta row */}
            <div className="flex items-center gap-2 pt-1 border-t border-dashed" style={{ borderColor: "hsl(var(--border) / 0.4)" }}>
              <div className="flex items-center gap-1.5 flex-1 min-w-0">
                <Clock className="h-3 w-3 text-muted-foreground/50 shrink-0" />
                <span className="text-[11px] text-muted-foreground font-medium tabular-nums truncate">
                  {event.start && fmtTime(event.start)}
                  {" – "}
                  {event.end && fmtTime(event.end)}
                </span>
              </div>
              {ext.frStatus && (
                <span className={cn(
                  "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border shrink-0",
                  ext.frStatus === "Open"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800"
                    : "bg-muted text-muted-foreground border-border/50"
                )}>
                  {ext.frStatus === "Open" && (
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                  )}
                  {ext.frStatus}
                </span>
              )}
            </div>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}