"use client";

import { useState, useEffect, useRef } from "react";
import { DateRange } from "react-day-picker";
import { authUtils } from "@/lib/auth-utils";
import { toast } from "sonner";
import { calendarServices } from "./services";
import {
  formatDateForApi,
  formatDateForToast,
  getDefaultDateRange,
  getTimezoneFromCookie,
  inferViewModeFromRange,
  getDateRangeFromViewMode,
} from "./lib/calendar-utils";
import type {
  FRAgent,
  GroupData,
  CalendarViewMode,
  OverviewCounts,
  UpcomingVisit,
  UnassignedTicket,
} from "./types/calendar";
import { OverviewPanel } from "./components/views/overview-panel";
import { CalendarFilters } from "./components/views/calendar-filters";
import { CalendarView } from "./components/views/calendar-view";

export default function CalendarPage() {
  // ============ Date Range State ============
  const defaultRange = getDefaultDateRange();
  const [dateRange, setDateRange] = useState<DateRange>({
    from: defaultRange.from,
    to: defaultRange.to,
  });

  // ============ View Mode State ============
  const [viewMode, setViewMode] = useState<CalendarViewMode>("day");

  // ============ Filter State ============
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);
  const [selectedAgentIds, setSelectedAgentIds] = useState<number[]>([]);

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
        // Deduplicate by ticket_id (keep first occurrence)
        const uniqueUpcomingVisits: UpcomingVisit[] = Array.from(
          new Map(
            (d.upcoming_visits || []).map((v: UpcomingVisit) => [v.ticket_id, v])
          ).values()
        ) as UpcomingVisit[];
        const uniqueUnassignedTickets: UnassignedTicket[] = Array.from(
          new Map(
            (d.unassigned_tickets || []).map((t: UnassignedTicket) => [t.ticket_id, t])
          ).values()
        ) as UnassignedTicket[];
        setUpcomingVisits(uniqueUpcomingVisits);
        setUnassignedTickets(uniqueUnassignedTickets);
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
      loadAllData(dateRange, selectedGroup, selectedAgentIds);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ============ Handlers ============

  /**
   * Flow A: DatePicker changed → infer view mode, update calendar + APIs
   */
  const handleDateChange = (from: string, to: string) => {
    const fromDate = new Date(from);
    const toDate = new Date(to);
    const newRange: DateRange = { from: fromDate, to: toDate };
    setDateRange(newRange);
    // Smart view mode inference
    const inferred = inferViewModeFromRange(fromDate, toDate);
    setViewMode(inferred);
    // Reset agent selection on date change
    setSelectedAgentIds([]);
    loadAllData(newRange, selectedGroup, []);
  };

  /**
   * Flow B-1: Calendar view mode tab clicked → derive date range, update picker + APIs
   */
  const handleViewModeChange = (mode: CalendarViewMode) => {
    setViewMode(mode);
    if (mode === "custom") return; // custom is only set via DatePicker
    // Derive the canonical date range for this mode anchored on today
    const derived = getDateRangeFromViewMode(mode, new Date());
    if (derived) {
      const newRange: DateRange = { from: derived.from, to: derived.to };
      setDateRange(newRange);
      setSelectedAgentIds([]);
      loadAllData(newRange, selectedGroup, []);
    }
  };

  /**
   * Flow B-2: Calendar prev/next/today navigation → update picker range + APIs
   */
  const handleVisibleRangeChange = (from: Date, to: Date) => {
    // FullCalendar end date is exclusive, subtract 1 day for inclusive range
    const inclusiveTo = new Date(to.getTime() - 86400000);
    const newRange: DateRange = { from, to: inclusiveTo };
    setDateRange(newRange);
    setSelectedAgentIds([]);
    loadAllData(newRange, selectedGroup, []);
  };

  const handleGroupChange = (group: string | null) => {
    setSelectedGroup(group);
    // Reset agent selection when group changes
    setSelectedAgentIds([]);
    loadFRListOnly(dateRange, group, []);
  };

  const handleAgentIdsChange = (ids: number[]) => {
    setSelectedAgentIds(ids);
    if (ids.length === 0) {
      // No filter — show all agents from last full fetch
      setCalendarAgents(allAgents);
      toast.success("Showing all field agents");
    } else {
      loadFRListOnly(dateRange, selectedGroup, ids);
    }
  };

  // ============ Render ============
  return (
    <div className="flex flex-col lg:flex-row gap-4 h-[calc(100vh-8rem)] min-h-[500px]">
      {/* Left Column — Overview Panel (30%) */}
      <div className="w-full lg:w-[30%] lg:min-w-[280px] flex-shrink-0 h-full overflow-hidden">
        <OverviewPanel
          counts={counts}
          upcomingVisits={upcomingVisits}
          unassignedTickets={unassignedTickets}
        />
      </div>

      {/* Right Column — Filters + Calendar (70%) */}
      <div className="flex-1 flex flex-col gap-3 min-w-0 overflow-hidden">
        <CalendarFilters
          groups={groups}
          agents={allAgents}
          selectedGroup={selectedGroup}
          selectedAgentIds={selectedAgentIds}
          dateRange={dateRange}
          onGroupChange={handleGroupChange}
          onAgentIdsChange={handleAgentIdsChange}
          onDateChange={handleDateChange}
        />
        <CalendarView
          agents={calendarAgents}
          timezone={getTimezoneFromCookie()}
          viewMode={viewMode}
          dateRange={dateRange}
          onViewModeChange={handleViewModeChange}
          onVisibleRangeChange={handleVisibleRangeChange}
        />
      </div>
    </div>
  );
}
