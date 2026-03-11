"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { DateRange } from "react-day-picker";
import { authUtils } from "@/lib/auth-utils";
import { toast } from "sonner";
import { calendarServices } from "./services";
import {
  formatDateForApi,
  formatDateForToast,
  getDefaultDateRange,
  getTimezoneFromCookie,
  convertWallClockToUtcIso,
} from "./lib/calendar-utils";
import type {
  FRAgent,
  GroupData,
  OverviewCounts,
  UpcomingVisit,
  UnassignedTicket,
  PendingSchedule,
  UserAccessPermissionResponse,
} from "./types/calendar";
import { OverviewPanel } from "./components/views/overview-panel";
import { CalendarFilters } from "./components/views/calendar-filters";
import { CalendarView } from "./components/views/calendar-view";
import { ScheduleDialog } from "./components/helpers/schedule-dialog";

export default function CalendarPage() {
  // ============ Date Range State ============
  const defaultRange = getDefaultDateRange();
  const [dateRange, setDateRange] = useState<DateRange>({
    from: defaultRange.from,
    to: defaultRange.to,
  });

  // ============ Filter State ============
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [selectedAgentIds, setSelectedAgentIds] = useState<number[]>([]);

  // ============ Loading State ============
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  // ============ Data State ============
  const [groups, setGroups] = useState<GroupData[]>([]);
  const [allAgents, setAllAgents] = useState<FRAgent[]>([]);
  const [calendarAgents, setCalendarAgents] = useState<FRAgent[]>([]);
  const [counts, setCounts] = useState<OverviewCounts>({
    upcoming_visits: 0,
    unassigned_tickets: 0,
    overdue_tickets: 0,
    high_priority_tickets: 0,
  });
  const [upcomingVisits, setUpcomingVisits] = useState<UpcomingVisit[]>([]);
  const [unassignedTickets, setUnassignedTickets] = useState<UnassignedTicket[]>([]);

  // ============ Schedule State ============
  const [pendingSchedule, setPendingSchedule] = useState<PendingSchedule | null>(null);
  const [isScheduleDialogOpen, setIsScheduleDialogOpen] = useState(false);
  const [isScheduling, setIsScheduling] = useState(false);
  const [visitTimeInterval, setVisitTimeInterval] = useState(120); // default 2 hours in minutes

  // ============ Refs ============
  const initialLoadDone = useRef(false);

  // ============ API: Fetch Dropdowns (once on mount) ============
  const fetchDropdowns = async () => {
    const token = authUtils.getToken();
    if (!token) return;
    try {
      const res = await calendarServices.getTicketDropdown(token);
      if (res?.status && res?.data?.[0]?.group_data) {
        setGroups(res.data[0].group_data);
      }
    } catch (err) {
      console.error("Failed to fetch dropdowns:", err);
    }
  };

  // ============ API: Fetch User Access Permissions (once on mount) ============
  const fetchUserAccessPermissions = async () => {
    const token = authUtils.getToken();
    if (!token) return;
    try {
      const res: UserAccessPermissionResponse = await calendarServices.getUserAccessPermissions(token);
      if (res?.status && res?.data?.[0]) {
        const visitInterval = res.data[0].visit_time_interval || 120;
        setVisitTimeInterval(visitInterval);
      }
    } catch (err) {
      console.error("Failed to fetch user access permissions:", err);
      // Keep default visit_time_interval of 120 minutes
    }
  };

  // ============ API: Load All Data (calendar + overview) ============
  const loadAllData = async (
    range: DateRange,
    group: string | null,
    agentIds: number[]
  ) => {
    const token = authUtils.getToken();
    if (!token || !range.from || !range.to) return;

    const tz = getTimezoneFromCookie();
    const fromStr = formatDateForApi(range.from);
    const toStr = formatDateForApi(range.to);
    const fromDisplay = formatDateForToast(range.from);
    const toDisplay = formatDateForToast(range.to);

    const [frRes, overviewRes] = await Promise.allSettled([
      calendarServices.getFRList(token, {
        start_date: fromStr,
        end_date: toStr,
        group_name: group,
        fr: agentIds,
        source: "calendar",
        timezone: tz,
      }),
      calendarServices.getTicketsVisitsData(token, {
        from_date: fromStr,
        to_date: toStr,
        time_zone: tz,
      }),
    ]);

    // Process FR list
    if (frRes.status === "fulfilled" && frRes.value?.status) {
      const agents = frRes.value.data?.[0]?.results || [];
      setAllAgents(agents);
      setCalendarAgents(agents);
      toast.success(
        `Field Agents Calendar from ${fromDisplay} to ${toDisplay} has been successfully loaded`
      );
    } else {
      toast.error("Failed to load calendar data");
    }

    // Process overview data
    if (overviewRes.status === "fulfilled" && overviewRes.value?.status) {
      const d = overviewRes.value.data?.[0]?.data;
      if (d) {
        setCounts(d.counts || { upcoming_visits: 0, unassigned_tickets: 0, overdue_tickets: 0, high_priority_tickets: 0 });
        setUpcomingVisits(d.upcoming_visits || []);
        setUnassignedTickets(d.unassigned_tickets || []);
      }
      toast.success(
        `Overview Data from ${fromDisplay} to ${toDisplay} has been successfully loaded`
      );
    } else {
      toast.error("Failed to load overview data");
    }
  };

  // ============ API: Load FR List Only (on filter changes) ============
  const loadFRListOnly = async (
    range: DateRange,
    group: string | null,
    agentIds: number[]
  ) => {
    const token = authUtils.getToken();
    if (!token || !range.from || !range.to) return;

    try {
      const res = await calendarServices.getFRList(token, {
        start_date: formatDateForApi(range.from),
        end_date: formatDateForApi(range.to),
        group_name: group,
        fr: agentIds,
        source: "calendar",
        timezone: getTimezoneFromCookie(),
      });

      if (res?.status) {
        const agents = res.data?.[0]?.results || [];
        // When filtering by agent IDs, only update calendar. Otherwise update both.
        if (agentIds.length > 0) {
          setCalendarAgents(agents);
        } else {
          setAllAgents(agents);
          setCalendarAgents(agents);
        }
        toast.success("Field Agents Calendar updated successfully");
      }
    } catch (err) {
      console.error("Failed to fetch FR list:", err);
      toast.error("Failed to update calendar data");
    }
  };

  // ============ Initial Load ============
  useEffect(() => {
    if (!initialLoadDone.current) {
      initialLoadDone.current = true;
      fetchDropdowns();
      fetchUserAccessPermissions();
      loadAllData(dateRange, selectedGroup, selectedAgentIds).finally(() => {
        setIsInitialLoading(false);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ============ Handlers ============

  /** DatePicker changed → update range and load data */
  const handleDateChange = (from: string, to: string) => {
    const newRange: DateRange = { from: new Date(from), to: new Date(to) };
    setDateRange(newRange);
    setSelectedAgentIds([]);
    loadAllData(newRange, selectedGroup, []);
  };

  /** Calendar navigation (prev/next/today) or view switch → update picker and load data */
  const handleVisibleRangeChange = useCallback(
    (from: Date, to: Date) => {
      const newRange: DateRange = { from, to };
      setDateRange(newRange);
      setSelectedAgentIds([]);
      loadAllData(newRange, selectedGroup, []);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedGroup]
  );

  const handleGroupChange = (group: string | null) => {
    setSelectedGroup(group);
    setSelectedAgentIds([]);
    loadFRListOnly(dateRange, group, []);
  };

  const handleAgentIdsChange = (ids: number[]) => {
    setSelectedAgentIds(ids);
    if (ids.length === 0) {
      setCalendarAgents(allAgents);
      toast.success("Showing all field agents");
    } else {
      loadFRListOnly(dateRange, selectedGroup, ids);
    }
  };

  // ============ Schedule Handlers ============

  /** Called when a UT card is dropped onto the calendar */
  const handleTicketDrop = useCallback((pending: PendingSchedule) => {
    setPendingSchedule(pending);
    setIsScheduleDialogOpen(true);
  }, []);

  /** Confirm schedule → call API → refresh data */
  const handleConfirmSchedule = useCallback(async () => {
    if (!pendingSchedule) return;

    const token = authUtils.getToken();
    if (!token) {
      toast.error("Authentication required");
      return;
    }

    setIsScheduling(true);

    try {
      const tz = getTimezoneFromCookie();

      // Convert FullCalendar wall-clock dates (fake UTC) to real UTC ISO strings
      const startTimeStr = convertWallClockToUtcIso(pendingSchedule.startTime, tz);
      const endTimeStr = convertWallClockToUtcIso(pendingSchedule.endTime, tz);

      // Date as YYYY-MM-DD (wall-clock value already represents local date)
      const dateStr = pendingSchedule.startTime.toISOString().split('T')[0];
      
      const res = await calendarServices.scheduleVisit(token, {
        status: pendingSchedule.ticket.status,
        ticket_id: pendingSchedule.ticket.ticket_id,
        assigned_agent_id: pendingSchedule.agentId,
        expected_start_time: startTimeStr,
        expected_end_time: endTimeStr,
        timezone: tz,
        date: dateStr,
      });

      if (res?.status) {
        toast.success(
          `Ticket #${pendingSchedule.ticket.ticket_id} scheduled to ${pendingSchedule.agentName} successfully`
        );
        // Close dialog and clear pending state
        setIsScheduleDialogOpen(false);
        setPendingSchedule(null);
        // Silent refresh — reload all data to reflect the new assignment
        loadAllData(dateRange, selectedGroup, selectedAgentIds);
      } else {
        toast.error(res?.error?.msg || "Failed to schedule visit");
        // Revert the temp event on failure
        pendingSchedule.revert();
        setIsScheduleDialogOpen(false);
        setPendingSchedule(null);
      }
    } catch (err) {
      console.error("Schedule visit failed:", err);
      toast.error("Failed to schedule visit. Please try again.");
      pendingSchedule.revert();
      setIsScheduleDialogOpen(false);
      setPendingSchedule(null);
    } finally {
      setIsScheduling(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingSchedule, dateRange, selectedGroup, selectedAgentIds]);

  /** Cancel schedule → revert temp event → close dialog */
  const handleCancelSchedule = useCallback(() => {
    if (pendingSchedule) {
      pendingSchedule.revert();
    }
    setPendingSchedule(null);
    setIsScheduleDialogOpen(false);
  }, [pendingSchedule]);

  // ============ Render ============
  return (
    <div className="flex flex-col lg:flex-row gap-3 md:gap-4 lg:h-[calc(100vh-8rem)] lg:min-h-[500px] min-h-screen">
      {/* Left Column — Overview Panel (20% on lg+, full-width on smaller) */}
      <div className="w-full lg:w-[20%] lg:min-w-[240px] lg:flex-shrink-0 lg:h-full lg:overflow-hidden h-auto max-h-[50vh] lg:max-h-none">
        <OverviewPanel
          counts={counts}
          upcomingVisits={upcomingVisits}
          unassignedTickets={unassignedTickets}
          isLoading={isInitialLoading}
          visitTimeInterval={visitTimeInterval}
        />
      </div>

      {/* Right Column — Filters + Calendar (80% on lg+, full-width on smaller) */}
      <div className="flex-1 flex flex-col gap-3 md:gap-4 min-w-0 lg:overflow-hidden lg:h-full px-3 md:px-4 lg:px-0 mb-4 lg:mb-0">
        <CalendarFilters
          groups={groups}
          agents={allAgents}
          selectedGroup={selectedGroup}
          selectedAgentIds={selectedAgentIds}
          dateRange={dateRange}
          hasPendingSchedule={!!pendingSchedule}
          onGroupChange={handleGroupChange}
          onAgentIdsChange={handleAgentIdsChange}
          onDateChange={handleDateChange}
          onScheduleClick={() => pendingSchedule && setIsScheduleDialogOpen(true)}
        />
        <CalendarView
          agents={calendarAgents}
          timezone={getTimezoneFromCookie()}
          dateRange={dateRange}
          onVisibleRangeChange={handleVisibleRangeChange}
          onTicketDrop={handleTicketDrop}
        />
      </div>

      {/* Schedule Confirmation Dialog */}
      <ScheduleDialog
        open={isScheduleDialogOpen}
        pending={pendingSchedule}
        isScheduling={isScheduling}
        onConfirm={handleConfirmSchedule}
        onCancel={handleCancelSchedule}
      />
    </div>
  );
}
