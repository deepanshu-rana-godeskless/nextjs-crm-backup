"use client";

import React from "react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, CalendarClock, User, MapPin, Ticket, Clock } from "lucide-react";
import { getPriorityStyle } from "../../lib/calendar-utils";
import type { PendingSchedule } from "../../types/calendar";

// ============ Types ============

interface ScheduleDialogProps {
  open: boolean;
  pending: PendingSchedule | null;
  isScheduling: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

// ============ Detail Row ============

function DetailRow({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 py-2.5">
      <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-muted shrink-0">
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium mb-0.5">
          {label}
        </p>
        <div className="text-sm text-foreground">{children}</div>
      </div>
    </div>
  );
}

// ============ Main Component ============

export function ScheduleDialog({
  open,
  pending,
  isScheduling,
  onConfirm,
  onCancel,
}: ScheduleDialogProps) {
  if (!pending) return null;

  const { ticket, agentName, startTime, endTime } = pending;
  const style = getPriorityStyle(ticket.priority);

  const formatDateTime = (date: Date) => {
    try {
      return format(date, "MMM dd, yyyy · hh:mm a");
    } catch {
      return String(date);
    }
  };

  const location = [ticket.location_name, ticket.city, ticket.state]
    .filter(Boolean)
    .join(", ");

  return (
    <Dialog open={open} onOpenChange={(v) => !v && !isScheduling && onCancel()}>
      <DialogContent className="sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarClock className="h-5 w-5 text-primary" />
            Schedule Visit
          </DialogTitle>
          <DialogDescription>
            Assign this unassigned ticket to a field agent. Review the details below and confirm.
          </DialogDescription>
        </DialogHeader>

        <div className="divide-y">
          {/* Ticket */}
          <DetailRow icon={Ticket} label="Ticket">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold">#{ticket.ticket_id}</span>
              <span className="text-muted-foreground">·</span>
              <span className="truncate">{ticket.customer_name}</span>
              <Badge
                variant="outline"
                className={cn(
                  "text-[10px] px-2 py-0.5 rounded-full font-medium border ml-auto",
                  style.bg,
                  style.text,
                  style.border
                )}
              >
                <div className={cn("w-1.5 h-1.5 rounded-full mr-1.5", style.dot)} />
                {ticket.priority}
              </Badge>
            </div>
          </DetailRow>

          {/* Status */}
          <DetailRow icon={Ticket} label="Status">
            <Badge
              variant="outline"
              className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-green-50 text-green-700 border-green-200 dark:bg-green-950/40 dark:text-green-400 dark:border-green-800"
            >
              {ticket.status}
            </Badge>
          </DetailRow>

          {/* Agent */}
          <DetailRow icon={User} label="Assigned Agent">
            <span className="font-medium">{agentName}</span>
          </DetailRow>

          {/* Location */}
          {location && (
            <DetailRow icon={MapPin} label="Location">
              <span className="leading-relaxed">{location}</span>
            </DetailRow>
          )}

          {/* Time Range */}
          <DetailRow icon={Clock} label="Scheduled Time">
            <div className="space-y-0.5">
              <p>
                <span className="text-muted-foreground text-xs">From:</span>{" "}
                {formatDateTime(startTime)}
              </p>
              <p>
                <span className="text-muted-foreground text-xs">To:</span>{" "}
                {formatDateTime(endTime)}
              </p>
            </div>
          </DetailRow>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={isScheduling}
            className="cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            disabled={isScheduling}
            className="gap-2 cursor-pointer"
          >
            {isScheduling && <Loader2 className="h-4 w-4 animate-spin" />}
            {isScheduling ? "Scheduling..." : "Confirm Schedule"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
