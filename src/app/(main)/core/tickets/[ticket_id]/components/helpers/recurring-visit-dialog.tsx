"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { toast } from "sonner";
import type { TicketDetails, RecurringPatternType, RecurringVisitPayload, ServiceCatalogTask } from "../../types/ticket-details";
import { scheduleVisit, getServiceCatalogTasks } from "../../services";
import {
  WEEKDAY_NAMES,
  WEEKDAY_SHORT,
  formatDateToYMD,
  getDefaultRecurringStartTime,
  getDefaultRecurringEndTime,
  generateDailyDates,
  generateWeeklyDates,
  generateMonthlyDates,
  validateRecurringVisit,
  calculateAutoEndDate,
} from "../../lib/ticket-details-utils";
import { authUtils } from "@/lib/auth-utils";
import { ComboBox } from "@/components/ui/combobox";
import type { ComboBoxOption } from "@/components/ui/combobox";

interface RecurringVisitDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ticket: TicketDetails | null;
  assignedAgent: string;
  setAssignedAgent: (agent: string) => void;
  agentOptions: ComboBoxOption[];
  group: string;
  timezone: string;
  maxVisits: number;
  onSuccess?: () => void;
  serviceCatalogManualFlow?: boolean;
  scName?: string;
}

export default function RecurringVisitDialog({
  open,
  onOpenChange,
  ticket,
  assignedAgent,
  setAssignedAgent,
  agentOptions,
  group,
  timezone,
  maxVisits,
  onSuccess,
  serviceCatalogManualFlow,
  scName,
}: RecurringVisitDialogProps) {
  // Form state
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  const [startTime, setStartTime] = useState<string>("");
  const [endTime, setEndTime] = useState<string>("");
  const [patternType, setPatternType] = useState<RecurringPatternType>("Daily");
  const [repeatFrequency, setRepeatFrequency] = useState<number>(1);
  const [selectedWeekdays, setSelectedWeekdays] = useState<number[]>([]);
  const [selectedMonthDates, setSelectedMonthDates] = useState<number[]>([]);

  // UI state
  const [loading, setLoading] = useState(false);
  const [scheduled, setScheduled] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Popover state
  const [startDateOpen, setStartDateOpen] = useState(false);
  const [endDateOpen, setEndDateOpen] = useState(false);

  // Service catalog state
  const [attachServiceCatalogTasks, setAttachServiceCatalogTasks] = useState(false);
  const [serviceCatalogTasks, setServiceCatalogTasks] = useState<ServiceCatalogTask[]>([]);
  const [selectedTaskIds, setSelectedTaskIds] = useState<number[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(false);

  const token = authUtils.getToken();

  // Computed values for service catalog
  const hasAvailableServiceCatalogTasks = useMemo(() => {
    return serviceCatalogTasks.length > 0;
  }, [serviceCatalogTasks]);

  const shouldShowServiceCatalogSection = useMemo(() => {
    return scName && serviceCatalogManualFlow;
  }, [scName, serviceCatalogManualFlow]);

  // Handle service catalog checkbox click
  const handleServiceCatalogCheckboxChange = useCallback((checked: boolean) => {
    if (!checked) {
      setAttachServiceCatalogTasks(false);
      setSelectedTaskIds([]);
      return;
    }

    // If no available tasks, show toast and don't enable checkbox
    if (!hasAvailableServiceCatalogTasks) {
      toast.warning("There has been a visit scheduled for all the service catalog tasks already");
      return;
    }

    setAttachServiceCatalogTasks(true);
  }, [hasAvailableServiceCatalogTasks]);

  // Initialize defaults when dialog opens
  useEffect(() => {
    if (open && !startDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      setStartDate(today);
      setStartTime(getDefaultRecurringStartTime());
      setEndTime(getDefaultRecurringEndTime());
      setPatternType("Daily");
      setRepeatFrequency(1);
      setSelectedWeekdays([]);
      setSelectedMonthDates([]);
      setScheduled(false);
      setError(null);
    }
  }, [open, startDate]);

  // Auto-calculate end date when start date or pattern changes
  useEffect(() => {
    if (startDate && !endDate) {
      const autoEnd = calculateAutoEndDate(startDate, patternType, repeatFrequency, maxVisits);
      setEndDate(autoEnd);
    }
  }, [startDate, patternType, repeatFrequency, maxVisits, endDate]);

  // Fetch service catalog tasks when conditions are met
  useEffect(() => {
    const shouldFetchTasks = scName && serviceCatalogManualFlow && attachServiceCatalogTasks;
    
    if (shouldFetchTasks && ticket?.id && token && open) {
      setLoadingTasks(true);
      
      getServiceCatalogTasks(token, ticket.id)
        .then(response => {
          if (response.status && response.data?.[0]?.tasks) {
            // Only show tasks where visit_created is false
            const availableTasks = response.data[0].tasks.filter(task => !task.visit_created);
            setServiceCatalogTasks(availableTasks);
          } else {
            setServiceCatalogTasks([]);
          }
        })
        .catch(err => {
          console.error("Error fetching service catalog tasks:", err);
          setServiceCatalogTasks([]);
        })
        .finally(() => {
          setLoadingTasks(false);
        });
    }
  }, [scName, serviceCatalogManualFlow, attachServiceCatalogTasks, ticket?.id, token, open]);

  // Generate dates based on current configuration
  const generatedDates = useMemo(() => {
    if (!startDate || !endDate) return [];

    switch (patternType) {
      case "Daily":
        return generateDailyDates(startDate, endDate, repeatFrequency, maxVisits);
      case "Weekly":
        return generateWeeklyDates(startDate, endDate, repeatFrequency, selectedWeekdays, maxVisits);
      case "Monthly":
        return generateMonthlyDates(startDate, endDate, repeatFrequency, selectedMonthDates, maxVisits);
      default:
        return [];
    }
  }, [startDate, endDate, patternType, repeatFrequency, selectedWeekdays, selectedMonthDates, maxVisits]);

  // Toggle weekday selection
  const toggleWeekday = useCallback((dayIndex: number) => {
    setSelectedWeekdays(prev => {
      if (prev.includes(dayIndex)) {
        return prev.filter(d => d !== dayIndex);
      }
      if (prev.length >= 6) {
        toast.warning("Maximum 6 days can be selected");
        return prev;
      }
      return [...prev, dayIndex];
    });
  }, []);

  // Toggle month date selection
  const toggleMonthDate = useCallback((date: number) => {
    setSelectedMonthDates(prev => {
      if (prev.includes(date)) {
        return prev.filter(d => d !== date);
      }
      return [...prev, date];
    });
  }, []);

  // Reset dialog state
  const resetState = useCallback(() => {
    setStartDate(undefined);
    setEndDate(undefined);
    setStartTime("");
    setEndTime("");
    setPatternType("Daily");
    setRepeatFrequency(1);
    setSelectedWeekdays([]);
    setSelectedMonthDates([]);
    setLoading(false);
    setScheduled(false);
    setError(null);
    setAttachServiceCatalogTasks(false);
    setServiceCatalogTasks([]);
    setSelectedTaskIds([]);
    setLoadingTasks(false);
  }, []);

  // Handle dialog close
  const handleClose = useCallback(() => {
    resetState();
    onOpenChange(false);
  }, [resetState, onOpenChange]);

  // Handle form submission
  const handleSubmit = async () => {
    setError(null);

    // Validate
    const validation = validateRecurringVisit(
      startDate,
      endDate,
      startTime,
      endTime,
      patternType,
      selectedWeekdays,
      selectedMonthDates,
      generatedDates
    );

    if (!validation.valid) {
      setError(validation.error);
      return;
    }

    // Validate service catalog tasks if checkbox is checked
    if (attachServiceCatalogTasks && selectedTaskIds.length === 0) {
      toast.error("Please select a service catalog task");
      return;
    }

    if (!ticket?.id || !token || !assignedAgent) {
      setError("Missing required ticket, agent, or authentication information");
      return;
    }

    setLoading(true);
    toast.loading("Scheduling recurring visits...", { id: "recurring-visit" });

    try {
      // Build expected start/end times using first generated date
      const firstDate = generatedDates[0];
      const [startH, startM] = startTime.split(':').map(Number);
      const [endH, endM] = endTime.split(':').map(Number);

      const buildUTCDateTime = (dateStr: string, time: string) => {
        const local = new Date(`${dateStr}T${time}:00`);
        return local.toISOString().replace(".000Z", "Z");
      };

      const expectedEnd = new Date(firstDate);
      expectedEnd.setHours(endH, endM, 0, 0);

      // Build days list for weekly pattern
      const daysList = patternType === "Weekly"
        ? selectedWeekdays.map(d => WEEKDAY_NAMES[d])
        : [];

      const payload: RecurringVisitPayload = {
        status: "Open",
        ticket_id: ticket.id,
        assigned_agent_id: Number(assignedAgent),
        expected_start_time: buildUTCDateTime(firstDate, startTime),
        expected_end_time: buildUTCDateTime(firstDate, endTime),
        date: formatDateToYMD(new Date(firstDate)),
        timezone,
        recurring_start_time: startTime,
        recurring_end_time: endTime,
        recurring_start_date: formatDateToYMD(startDate!),
        recurring_end_date: formatDateToYMD(endDate!),
        recurring_event: patternType,
        days_list: patternType === "Weekly"
          ? selectedWeekdays.map(d => WEEKDAY_NAMES[d])
          : [],
        custom_dates: generatedDates,
        is_payment_required: false,
      };

      if (group) {
        payload.group_id = group;
      }

      // Add service catalog task IDs if selected
      if (attachServiceCatalogTasks && selectedTaskIds.length > 0) {
        payload.task_ids = selectedTaskIds[0];
      }

      const response = await scheduleVisit(token, payload);

      if (response.status) {
        setScheduled(true);
        toast.success(
          `${generatedDates.length} recurring visits scheduled successfully!`,
          { id: "recurring-visit", duration: 8000 }
        );
        onSuccess?.();
      } else {
        const errorMsg = response.error?.msg || response.error?.message || "Failed to schedule recurring visits";
        setError(errorMsg);
        toast.error(errorMsg, { id: "recurring-visit" });
      }
    } catch (err: any) {
      console.error("Error scheduling recurring visits:", err);
      const errorMsg = err?.message || "Error scheduling recurring visits";
      setError(errorMsg);
      toast.error(errorMsg, { id: "recurring-visit" });
    } finally {
      setLoading(false);
    }
  };

  // Format date for display
  const formatDisplayDate = (date: Date | undefined) => {
    if (!date) return "Select date";
    return format(date, "PPP");
  };

  // Today's date for min date
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader className="gap-2">
          <DialogTitle className="text-base font-semibold">
            Schedule Recurring Visits
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground leading-relaxed">
            Create multiple visits based on a recurring pattern. Configure the schedule below and preview the generated dates.
          </DialogDescription>
        </DialogHeader>

        {!scheduled ? (
          <div className="py-4 space-y-5">
            {/* Start/End Date Row */}
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 w-full">
              <div className="flex-1 space-y-2">
                <Label className="text-sm font-medium">Start Date</Label>
                <Popover open={startDateOpen} onOpenChange={setStartDateOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !startDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formatDisplayDate(startDate)}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={startDate}
                      onSelect={(date) => {
                        setStartDate(date);
                        setEndDate(undefined); // Reset end date when start changes
                        setStartDateOpen(false);
                      }}
                      disabled={(date) => date < today}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="flex-1 space-y-2">
                <Label className="text-sm font-medium">End Date</Label>
                <Popover open={endDateOpen} onOpenChange={setEndDateOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !endDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formatDisplayDate(endDate)}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={endDate}
                      onSelect={(date) => {
                        setEndDate(date);
                        setEndDateOpen(false);
                      }}
                      disabled={(date) => date < (startDate || today)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            {/* Visit Times Row */}
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 w-full">
              <div className="flex-1 space-y-1.5">
                <Label className="text-xs text-muted-foreground">Start Time</Label>
                <Input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full"
                />
              </div>
              <div className="flex-1 space-y-1.5">
                <Label className="text-xs text-muted-foreground">End Time</Label>
                <Input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full"
                />
              </div>
            </div>

            {/* Repeat Every + Field Agent ComboBox */}
            <div className="space-y-3">
              {/* Desktop labels */}
              <div className="hidden sm:grid sm:grid-cols-[0.5fr_0.3fr_1.2fr] gap-3">
                <Label className="text-sm font-medium col-span-2">
                  Repeat Every
                </Label>
                <Label className="text-sm font-medium">
                  Field Agent <span className="text-red-500">*</span>
                </Label>
              </div>

              {/* Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-[0.5fr_0.7fr_1.8fr] gap-3">
                {/* Repeat Frequency */}
                <div className="space-y-1 sm:space-y-0">
                  <Label className="sm:hidden text-sm font-medium">
                    Repeat Every
                  </Label>
                  <Input
                    type="number"
                    min={1}
                    max={99}
                    value={repeatFrequency}
                    onChange={(e) => setRepeatFrequency(Math.min(99, Math.max(1, parseInt(e.target.value) || 1)))}
                    className="w-full"
                  />
                </div>

                {/* Pattern */}
                <Select value={patternType} onValueChange={(v) => setPatternType(v as RecurringPatternType)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Daily">Day(s)</SelectItem>
                    <SelectItem value="Weekly">Week(s)</SelectItem>
                    <SelectItem value="Monthly">Month(s)</SelectItem>
                  </SelectContent>
                </Select>

                {/* Field Agent */}
                <div className="space-y-1 sm:space-y-0">
                  <Label className="sm:hidden text-sm font-medium">
                    Field Agent <span className="text-red-500">*</span>
                  </Label>
                  <ComboBox
                    options={agentOptions}
                    value={assignedAgent}
                    onChange={(v) => setAssignedAgent(v ?? "")}
                    placeholder="Select Field Agent"
                    className="w-full"
                  />
                </div>
              </div>
            </div>

            {/* Service Catalog Tasks Section */}
            {shouldShowServiceCatalogSection && (
              <div className="space-y-3">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="attach-service-catalog"
                      checked={attachServiceCatalogTasks}
                      onCheckedChange={handleServiceCatalogCheckboxChange}
                      disabled={!hasAvailableServiceCatalogTasks}
                    />
                    <Label
                      htmlFor="attach-service-catalog"
                      className={cn(
                        "text-sm font-medium cursor-pointer",
                        !hasAvailableServiceCatalogTasks && "text-muted-foreground cursor-not-allowed"
                      )}
                    >
                      Attach Service Catalog Tasks
                    </Label>
                  </div>
                  {!hasAvailableServiceCatalogTasks && !loadingTasks && (
                    <p className="text-xs text-muted-foreground pl-6">
                      All service catalog tasks already have scheduled visits
                    </p>
                  )}
                </div>

                {attachServiceCatalogTasks && (
                  <div className="space-y-2 pl-6">
                    <Label className="text-sm font-medium">Select Tasks</Label>
                    {loadingTasks ? (
                      <div className="text-sm text-muted-foreground py-4">Loading tasks...</div>
                    ) : serviceCatalogTasks.length > 0 ? (
                      <>
                        <ScrollArea className="h-[120px] rounded-md border p-2">
                          <div className="space-y-2">
                            {serviceCatalogTasks.map(task => (
                              <div key={task.id} className="flex items-center space-x-3 p-2 rounded-md hover:bg-muted/50">
                                <Checkbox
                                  id={`task-${task.id}`}
                                  checked={selectedTaskIds.includes(task.id)}
                                  onCheckedChange={(checked) => {
                                    if (checked) {
                                      setSelectedTaskIds(prev => [...prev, task.id]);
                                    } else {
                                      setSelectedTaskIds(prev => prev.filter(id => id !== task.id));
                                    }
                                  }}
                                />
                                <Label htmlFor={`task-${task.id}`} className="flex-1 cursor-pointer">
                                  <div className="flex items-center justify-between">
                                    <span className="text-sm font-medium">{task.name}</span>
                                  </div>
                                </Label>
                              </div>
                            ))}
                          </div>
                        </ScrollArea>
                        {selectedTaskIds.length > 0 && (
                          <p className="text-xs text-muted-foreground pl-2">
                            {selectedTaskIds.length} task{selectedTaskIds.length !== 1 ? 's' : ''} selected
                          </p>
                        )}
                      </>
                    ) : (
                      <div className="text-sm text-muted-foreground text-center py-4 border rounded-md">
                        No available service catalog tasks found
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Weekly Day Selector */}
            {patternType === "Weekly" && (
              <div className="space-y-2">
                <Label className="text-sm font-medium">Select Days</Label>
                <div className="flex gap-2 flex-wrap">
                  {WEEKDAY_SHORT.map((letter, index) => (
                    <Button
                      key={index}
                      type="button"
                      variant={selectedWeekdays.includes(index) ? "default" : "outline"}
                      size="sm"
                      className="w-9 h-9 p-0"
                      onClick={() => toggleWeekday(index)}
                    >
                      {letter}
                    </Button>
                  ))}
                </div>
                {selectedWeekdays.length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    Selected: {selectedWeekdays.sort((a, b) => a - b).map(d => WEEKDAY_NAMES[d]).join(", ")}
                  </p>
                )}
              </div>
            )}

            {/* Monthly Date Selector */}
            {patternType === "Monthly" && (
              <div className="space-y-2">
                <Label className="text-sm font-medium">Select Dates</Label>
                <div className="grid grid-cols-7 gap-1.5">
                  {Array.from({ length: 31 }, (_, i) => i + 1).map((date) => (
                    <div key={date} className="flex items-center justify-center">
                      <button
                        type="button"
                        onClick={() => toggleMonthDate(date)}
                        className={cn(
                          "w-8 h-8 text-xs rounded-md border flex items-center justify-center transition-colors",
                          selectedMonthDates.includes(date)
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-background hover:bg-muted border-input"
                        )}
                      >
                        {date}
                      </button>
                    </div>
                  ))}
                </div>
                {selectedMonthDates.length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    Selected: {selectedMonthDates.sort((a, b) => a - b).join(", ")}
                  </p>
                )}
              </div>
            )}

            {/* Error Display */}
            {error && (
              <div className="text-sm text-red-500 bg-red-50 dark:bg-red-900/20 p-3 rounded-md">
                {error}
              </div>
            )}

            {/* Visits Scheduled For Preview */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">Visits Scheduled For</Label>
                <span className="text-xs text-muted-foreground">
                  {generatedDates.length} visit{generatedDates.length !== 1 ? "s" : ""} (max: {maxVisits})
                </span>
              </div>
              {generatedDates.length > 0 ? (
                <ScrollArea className="h-[100px] rounded-md border p-2">
                  <div className="flex flex-wrap gap-1.5">
                    {generatedDates.map((date) => (
                      <Badge key={date} variant="secondary" className="text-xs">
                        {format(new Date(date), "dd MMM, yyyy")}
                      </Badge>
                    ))}
                  </div>
                </ScrollArea>
              ) : (
                <div className="text-sm text-muted-foreground text-center py-4 border rounded-md">
                  {patternType === "Weekly" && selectedWeekdays.length === 0
                    ? "Select at least one weekday to see scheduled visits"
                    : patternType === "Monthly" && selectedMonthDates.length === 0
                      ? "Select at least one date to see scheduled visits"
                      : "No visits scheduled. Please adjust your selection."}
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Success State */
          <div className="py-6 space-y-2">
            <div className="text-center">
              <div className="text-4xl">✅</div>
              <p className="text-sm font-medium text-green-600 dark:text-green-400 mt-2">
                Recurring visits scheduled successfully!
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {generatedDates.length} visits have been created based on your recurring pattern.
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
              onClick={handleSubmit}
              disabled={
                loading || 
                generatedDates.length === 0 || 
                !assignedAgent ||
                (attachServiceCatalogTasks && selectedTaskIds.length === 0)
              }
            >
              {loading ? "Scheduling..." : `Schedule ${generatedDates.length} Visit${generatedDates.length !== 1 ? "s" : ""}`}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
