"use client";

import React from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface AutoScheduleAiDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Loading/success states
  autoScheduleLoading: boolean;
  autoScheduleScheduled: boolean;
  // Config
  scheduleWorkOrderForTime: number;
  scheduleWorkOrderAfterTime: number;
  formatMinutesToHumanReadable: (minutes: number) => string;
  // Handlers
  onSubmit: () => void;
  onClose: () => void;
}

export default function AutoScheduleAiDialog({
  open,
  onOpenChange,
  autoScheduleLoading,
  autoScheduleScheduled,
  scheduleWorkOrderForTime,
  scheduleWorkOrderAfterTime,
  formatMinutesToHumanReadable,
  onSubmit,
  onClose,
}: AutoScheduleAiDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader className="gap-2">
          <DialogTitle className="text-base font-semibold">
            Auto Schedule AI
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground leading-relaxed">
            Automatically broadcast and schedule work orders to the best available field agents.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4 space-y-4">
          {!autoScheduleScheduled ? (
            <div className="text-sm text-foreground bg-muted p-4 rounded-md">
              This will broadcast the work order to the best available field agents and schedule it for{" "}
              <span className="font-semibold">{formatMinutesToHumanReadable(scheduleWorkOrderForTime)}</span>{" "}
              after{" "}
              <span className="font-semibold">{formatMinutesToHumanReadable(scheduleWorkOrderAfterTime)}</span>{" "}
              from now.
            </div>
          ) : (
            <div className="text-center py-6 space-y-2">
              <div className="text-4xl">✅</div>
              <p className="text-sm font-medium text-green-600 dark:text-green-400">
                Work order broadcasted successfully!
              </p>
              <p className="text-xs text-muted-foreground">
                The work order has been sent to the best available field agents.
              </p>
            </div>
          )}
        </div>

        <DialogFooter className="flex flex-col-reverse sm:flex-row sm:justify-between gap-2">
          <Button variant="outline" onClick={onClose}>
            {autoScheduleScheduled ? "Close" : "Cancel"}
          </Button>
          {!autoScheduleScheduled && (
            <Button onClick={onSubmit} disabled={autoScheduleLoading}>
              {autoScheduleLoading ? "Broadcasting..." : "Broadcast Visit"}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}