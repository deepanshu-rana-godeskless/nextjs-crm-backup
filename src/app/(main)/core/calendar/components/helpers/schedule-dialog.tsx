"use client";

import React from "react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Loader2, User, MapPin, Ticket, Clock, Zap, X, Radio,
} from "lucide-react";
import { getPriorityStyle, formatWallClockTimeForDisplay } from "../../lib/calendar-utils";
import type { PendingSchedule } from "../../types/calendar";

interface ScheduleDialogProps {
  open: boolean;
  pending: PendingSchedule | null;
  isScheduling: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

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

  const location = [ticket.location_name, ticket.city, ticket.state]
    .filter(Boolean)
    .join(", ");

  const isHighPriority = ["critical", "high", "urgent"].includes(
    ticket.priority?.toLowerCase()
  );

  return (
    <Dialog open={open} onOpenChange={(v) => !v && !isScheduling && onCancel()}>
      <DialogContent className="sm:max-w-[420px] p-0 overflow-hidden rounded-2xl border border-border/60 shadow-2xl gap-0 bg-card">
        {/* ── TOP: DISPATCH IDENTITY ── */}
        <div className="relative px-6 pt-6 pb-5 bg-muted/40 border-b border-border/50 overflow-hidden">
          <div className="relative space-y-3">
            {/* Top row: label + priority */}
            <div className="flex items-center justify-between my-3">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-muted-foreground">
                  Dispatch Confirmation
                </span>
              </div>
              <Badge
                variant="outline"
                className={cn(
                  "text-[10px] px-2.5 py-1 rounded-full font-bold border gap-1.5 flex items-center",
                  style.bg, style.text, style.border,
                )}
              >
                <span className={cn("h-1.5 w-1.5 rounded-full", style.dot, isHighPriority && "animate-pulse")} />
                {ticket.priority}
              </Badge>
            </div>

            {/* Customer name — HERO */}
            <div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-medium mb-0.5">
                Customer
              </p>
              <h2 className="text-xl font-black text-foreground tracking-tight leading-none">
                {ticket.customer_name}
              </h2>
            </div>

            {/* Ticket + status chips */}
            <div className="flex items-center gap-2">
              <div className="inline-flex items-center gap-1.5 bg-muted rounded-lg px-2.5 py-1.5">
                <Ticket
                  className="h-3 w-3 text-muted-foreground"
                  style={{ transform: "rotate(45deg)" }}
                />
                <span className="text-xs font-bold text-foreground tabular-nums">
                  #{ticket.ticket_id}
                </span>
              </div>
              <div className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-800 rounded-lg px-2.5 py-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 capitalize">
                  {ticket.status}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ── MIDDLE: MISSION BRIEF ── */}
        <div className="px-6 py-5 space-y-2 bg-card">

          {/* Agent */}
          <div className="flex items-center gap-3 rounded-xl bg-muted/40 border border-border/50 px-4 py-3">
            <div className="h-8 w-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
              <User className="h-3.5 w-3.5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">
                Field Agent
              </p>
              <p className="text-sm font-bold text-foreground truncate">{agentName}</p>
            </div>
          </div>

          {/* Time window */}
          <div className="rounded-xl bg-muted/40 border border-border/50 px-4 py-3">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="h-3.5 w-3.5 text-muted-foreground" />
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">
                Time Window
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex-1 bg-muted/60 rounded-lg px-3 py-2 text-center">
                <p className="text-[9px] text-muted-foreground uppercase tracking-wider mb-0.5">Start</p>
                <p className="text-base font-black text-foreground tabular-nums leading-none">
                  {formatWallClockTimeForDisplay(startTime)}
                </p>
              </div>
              <div className="flex flex-col items-center gap-1 shrink-0">
                  <span>-</span>
              </div>
              <div className="flex-1 bg-muted/60 rounded-lg px-3 py-2 text-center">
                <p className="text-[9px] text-muted-foreground uppercase tracking-wider mb-0.5">End</p>
                <p className="text-base font-black text-foreground tabular-nums leading-none">
                  {formatWallClockTimeForDisplay(endTime)}
                </p>
              </div>
            </div>
          </div>

          {/* Location */}
          {location && (
            <div className="flex items-start gap-3 rounded-xl bg-muted/40 border border-border/50 px-4 py-3">
              <MapPin className="h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5" />
              <div>
                <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium mb-0.5">
                  Location
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed">{location}</p>
              </div>
            </div>
          )}
        </div>

        {/* ── FOOTER: ACTIONS ── */}
        <div className="px-6 pb-6 pt-1 bg-card flex gap-3">
          <Button
            variant="ghost"
            onClick={onCancel}
            disabled={isScheduling}
            className="flex-1 rounded-xl border border-border text-muted-foreground hover:text-foreground hover:bg-muted transition-all cursor-pointer h-11"
          >
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            disabled={isScheduling}
            className={cn(
              "flex-2 basis-2/3 rounded-xl h-11 font-bold text-sm gap-2 cursor-pointer transition-all",
              isHighPriority
                ? "bg-red-500 hover:bg-red-400 text-white shadow-[0_4px_20px_rgba(239,68,68,0.3)]"
                : "bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_4px_20px_hsl(var(--primary)/0.3)]"
            )}
          >
            {isScheduling ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Deploying…
              </>
            ) : (
              <>
                Schedule Visit
              </>
            )}
          </Button>
        </div>

      </DialogContent>
    </Dialog>
  );
}