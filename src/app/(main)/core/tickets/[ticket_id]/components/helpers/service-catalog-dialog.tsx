"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import type { TicketDetails, ServiceCatalogTask, ServiceCatalogScheduleRequest } from "../../types/ticket-details";
import { getServiceCatalogTasks, scheduleServiceCatalogVisits } from "../../services";
import { authUtils } from "@/lib/auth-utils";
import { getCurrencyFromCookie } from "../../lib/ticket-details-utils";

interface ServiceCatalogDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ticket: TicketDetails | null;
  onSuccess?: () => void;
}

export default function ServiceCatalogDialog({
  open,
  onOpenChange,
  ticket,
  onSuccess,
}: ServiceCatalogDialogProps) {
  // State management
  const [tasks, setTasks] = useState<ServiceCatalogTask[]>([]);
  const [selectedTasks, setSelectedTasks] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [scheduling, setScheduling] = useState(false);
  const [scheduled, setScheduled] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const token = authUtils.getToken();

  // Currency symbol from cookie
  const currency = useMemo(() => getCurrencyFromCookie(), []);

  // Reset state when dialog opens
  useEffect(() => {
    if (open && !scheduled) {
      setTasks([]);
      setSelectedTasks([]);
      setLoading(false);
      setScheduling(false);
      setError(null);
      fetchTasks();
    }
  }, [open, scheduled]);

  // Fetch service catalog tasks
  const fetchTasks = useCallback(async () => {
    if (!ticket?.id || !token) return;

    setLoading(true);
    setError(null);
    toast.loading("Loading service catalog tasks...", { id: "service-catalog-loading" });

    try {
      const response = await getServiceCatalogTasks(token, ticket.id);
      
      if (response.status && response.data?.[0]?.tasks) {
        setTasks(response.data[0].tasks);
        toast.success(`${response.data[0].tasks.length} service catalog tasks found`, { id: "service-catalog-loading" });
      } else {
        setTasks([]);
        toast.info("No service catalog tasks found for this ticket", { id: "service-catalog-loading" });
      }
    } catch (err: any) {
      console.error("Error fetching service catalog tasks:", err);
      const errorMsg = err?.message || "Failed to fetch service catalog tasks";
      setError(errorMsg);
      toast.error(errorMsg, { id: "service-catalog-loading" });
    } finally {
      setLoading(false);
    }
  }, [ticket?.id, token]);

  // Available tasks (not already visited)
  const availableTasks = useMemo(() => {
    return tasks.filter(task => !task.visit_created);
  }, [tasks]);

  // Disabled tasks (already visited)
  const disabledTasks = useMemo(() => {
    return tasks.filter(task => task.visit_created);
  }, [tasks]);

  // Can schedule check
  const canSchedule = useMemo(() => {
    return selectedTasks.length > 0 && !scheduling;
  }, [selectedTasks.length, scheduling]);

  // Handle task selection
  const handleTaskToggle = useCallback((taskId: number, checked: boolean) => {
    setSelectedTasks(prev => 
      checked 
        ? [...prev, taskId]
        : prev.filter(id => id !== taskId)
    );
  }, []);

  // Handle select all
  const handleSelectAll = useCallback((checked: boolean) => {
    setSelectedTasks(checked ? availableTasks.map(task => task.id) : []);
  }, [availableTasks]);

  // All available tasks selected check
  const allSelected = useMemo(() => {
    return availableTasks.length > 0 && selectedTasks.length === availableTasks.length;
  }, [availableTasks.length, selectedTasks.length]);

  // Some tasks selected check
  const someSelected = useMemo(() => {
    return selectedTasks.length > 0 && selectedTasks.length < availableTasks.length;
  }, [selectedTasks.length, availableTasks.length]);

  // Reset dialog state
  const resetState = useCallback(() => {
    setTasks([]);
    setSelectedTasks([]);
    setLoading(false);
    setScheduling(false);
    setScheduled(false);
    setError(null);
  }, []);

  // Handle dialog close
  const handleClose = useCallback(() => {
    resetState();
    onOpenChange(false);
  }, [resetState, onOpenChange]);

  // Handle schedule
  const handleSchedule = async () => {
    if (!ticket?.id || !token || selectedTasks.length === 0) {
      toast.error("Please select at least one service catalog task");
      return;
    }

    setScheduling(true);
    toast.loading("Scheduling service catalog visits...", { id: "service-catalog-schedule" });

    try {
      const payload: ServiceCatalogScheduleRequest = {
        ticket_id: ticket.id,
        tasks: selectedTasks.map(id => ({ id })) as [{ id: number }],
        is_payment_required: false,
      };

      const response = await scheduleServiceCatalogVisits(token, payload);

      if (response.status && response.data?.[0]) {
        const selectedTaskNames = tasks
          .filter(task => selectedTasks.includes(task.id))
          .map(task => task.name)
          .join(", ");

        const successMessage = `${response.data[0].msg} for ${selectedTaskNames} service catalog task${selectedTasks.length > 1 ? 's' : ''}`;
        
        setScheduled(true);
        toast.success(successMessage, { id: "service-catalog-schedule", duration: 8000 });
        onSuccess?.();
      } else {
        const errorMsg = response.error?.msg || response.error?.message || "Failed to schedule service catalog visits";
        setError(errorMsg);
        toast.error(errorMsg, { id: "service-catalog-schedule" });
      }
    } catch (err: any) {
      console.error("Error scheduling service catalog visits:", err);
      const errorMsg = err?.message || "Error scheduling service catalog visits";
      setError(errorMsg);
      toast.error(errorMsg, { id: "service-catalog-schedule" });
    } finally {
      setScheduling(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader className="gap-2">
          <DialogTitle className="text-base font-semibold">
            Service Catalog
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground leading-relaxed">
            Select service catalog tasks to schedule visits for this ticket.
          </DialogDescription>
        </DialogHeader>

        {!scheduled ? (
          <div className="py-4 space-y-4">
            {/* Loading State */}
            {loading && (
              <div className="text-center py-6 text-sm text-muted-foreground">
                Loading service catalog tasks...
              </div>
            )}

            {/* Error State */}
            {error && (
              <div className="text-sm text-red-500 bg-red-50 dark:bg-red-900/20 p-3 rounded-md">
                {error}
              </div>
            )}

            {/* Tasks List */}
            {!loading && !error && tasks.length > 0 && (
              <div className="space-y-4">
                {/* Select All Checkbox */}
                {availableTasks.length > 0 && (
                  <div className="flex items-center space-x-2 pb-2 border-b">
                    <Checkbox
                      id="select-all"
                      checked={someSelected && !allSelected ? "indeterminate" : allSelected}
                      onCheckedChange={handleSelectAll}
                    />
                    <Label htmlFor="select-all" className="text-sm font-medium cursor-pointer">
                      Select All Available Tasks
                    </Label>
                  </div>
                )}

                {/* Available Tasks */}
                {availableTasks.length > 0 && (
                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Available Tasks</Label>
                    <ScrollArea className="h-[200px] rounded-md border overflow-hidden">
                      <div className="space-y-3 p-2">
                        {availableTasks.map((task) => (
                          <div key={task.id} className="flex items-center space-x-3 p-2 rounded-md hover:bg-muted/50">
                            <Checkbox
                              id={`task-${task.id}`}
                              checked={selectedTasks.includes(task.id)}
                              onCheckedChange={(checked) => handleTaskToggle(task.id, checked as boolean)}
                            />
                            <div className="flex-1 cursor-pointer" onClick={() => handleTaskToggle(task.id, !selectedTasks.includes(task.id))}>
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-medium truncate flex-1 min-w-0">{task.name}</span>
                                <Badge variant="secondary" className="text-xs shrink-0">
                                  {currency} {task.amount}
                                </Badge>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>
                )}

                {/* Disabled Tasks */}
                {disabledTasks.length > 0 && (
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-muted-foreground">Tasks with Scheduled Visits</Label>
                    <div className="text-xs text-muted-foreground bg-muted p-2 rounded-md mb-2">
                      Service tasks that have scheduled visits are disabled.
                    </div>
                    <ScrollArea className="h-[150px] rounded-md border bg-muted/20 overflow-hidden">
                      <div className="space-y-3 p-2">
                        {disabledTasks.map((task) => (
                          <div key={task.id} className="flex items-center space-x-3 p-2 rounded-md opacity-50">
                            <Checkbox
                              id={`disabled-task-${task.id}`}
                              checked={false}
                              disabled
                            />
                            <div className="flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-medium text-muted-foreground truncate flex-1 min-w-0">{task.name}</span>
                                <Badge variant="outline" className="text-xs shrink-0">
                                  {currency} {task.amount}
                                </Badge>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>
                )}

                {/* Selection Summary */}
                {selectedTasks.length > 0 && (
                  <div className="text-sm text-muted-foreground bg-blue-50 dark:bg-blue-900/20 p-3 rounded-md">
                    {selectedTasks.length} task{selectedTasks.length > 1 ? 's' : ''} selected for scheduling
                  </div>
                )}
              </div>
            )}

            {/* No Tasks State */}
            {!loading && !error && tasks.length === 0 && (
              <div className="text-center py-6 text-sm text-muted-foreground">
                No service catalog tasks found for this ticket.
              </div>
            )}
          </div>
        ) : (
          /* Success State */
          <div className="py-6 space-y-2">
            <div className="text-center">
              <div className="text-4xl">✅</div>
              <p className="text-sm font-medium text-green-600 dark:text-green-400 mt-2">
                Service catalog visits scheduled successfully!
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {selectedTasks.length} visit{selectedTasks.length > 1 ? 's have' : ' has'} been created for the selected service catalog tasks.
              </p>
            </div>
          </div>
        )}

        <DialogFooter className="flex flex-col-reverse sm:flex-row sm:justify-between gap-2">
          <Button variant="outline" onClick={handleClose}>
            {scheduled ? "Close" : "Cancel"}
          </Button>
          {!scheduled && (
            <Button
              onClick={handleSchedule}
              disabled={!canSchedule || loading}
            >
              {scheduling ? "Scheduling..." : `Schedule ${selectedTasks.length} Task${selectedTasks.length !== 1 ? 's' : ''}`}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}