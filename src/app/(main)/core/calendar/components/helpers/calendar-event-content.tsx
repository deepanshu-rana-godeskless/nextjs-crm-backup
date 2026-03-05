"use client";

import React from "react";
import type { EventContentArg } from "@fullcalendar/core";
import { cn } from "@/lib/utils";
import { formatTime, getPriorityDot } from "../../lib/calendar-utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function CalendarEventContent({ eventInfo }: { eventInfo: EventContentArg }) {
  const { event } = eventInfo;
  const ext = event.extendedProps || {};

  return (
    <TooltipProvider delayDuration={200}>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="flex items-center gap-1.5 px-2 py-0.5 h-full min-w-0 rounded-sm">
            <div className={cn("w-1.5 h-1.5 rounded-full shrink-0", getPriorityDot(ext.priority))} />
            <span className="text-[11px] font-medium truncate text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.3)]">
              {event.title?.replace("Work Order: ", "") || "Visit"}
            </span>
          </div>
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-[300px] p-3" sideOffset={8}>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-bold">#{ext.ticketId}</span>
              <span className={cn(
                "text-[10px] px-1.5 py-0.5 rounded-full font-medium",
                ext.priority?.toLowerCase().includes("critical") && "bg-red-100 text-red-700",
                ext.priority?.toLowerCase().includes("high") && "bg-orange-100 text-orange-700",
                ext.priority?.toLowerCase().includes("medium") && "bg-blue-100 text-blue-700",
                ext.priority?.toLowerCase().includes("low") && "bg-slate-100 text-slate-600",
              )}>
                {ext.priority}
              </span>
            </div>
            <p className="text-xs font-medium leading-snug">{event.title}</p>
            {ext.customerName && (
              <div className="text-[11px] text-muted-foreground">
                <span className="font-medium text-foreground">Customer:</span> {ext.customerName}
              </div>
            )}
            {ext.address && (
              <div className="text-[11px] text-muted-foreground leading-snug">
                <span className="font-medium text-foreground">Location:</span> {ext.address}
              </div>
            )}
            <div className="flex items-center gap-3 text-[11px] text-muted-foreground pt-1 border-t">
              <span>{event.start && formatTime(event.start.toISOString())} – {event.end && formatTime(event.end.toISOString())}</span>
              <span className="capitalize">{ext.visitType}</span>
              <span className={cn(
                "px-1.5 py-0.5 rounded text-[10px] font-medium",
                ext.frStatus === "Open" ? "bg-green-100 text-green-700" : "bg-muted text-muted-foreground"
              )}>
                {ext.frStatus}
              </span>
            </div>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
