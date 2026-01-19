"use client";
import React, { useEffect, useState, useMemo } from "react";
import TicketAgentsMap from "../helpers/ticket-agents-map";
import AgentAvailabilityCalendar from "../helpers/agent-availability-calendar";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { ComboBox } from "@/components/ui/combobox";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Wrench, Search, ChevronDown, Car, Footprints, Bike, Bus, Maximize2, ChevronLeft, ChevronRight, Route } from "lucide-react";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, } from "@/components/ui/dropdown-menu";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { TicketDetails, frListDataApiResponse, AssociatedAsset, UserAccessPermissions, UserAccessPermissionsResponse, BestMatchAgent, AutoScheduleVisitRequest } from "../../types/ticket-details";
import { frListLocation, getTicketDropdownV2, scheduleVisit, getAssociatedAssets, getUserAccessPermissions, getBestMatchAgents, autoScheduleVisit } from "../../services";
import { toComboBoxOptions, ComboBoxOption, LOCATION_TYPE_OPTIONS, getFrLocationFromSelection, getPlansConfigFromCookie, MIN_VISIT_DURATION_MINUTES, getMinPreferredTime, formatDateToUTC, formatMinutesToHumanReadable } from "../../lib/ticket-details-utils";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { authUtils } from "@/lib/auth-utils";
import { Calendar24 } from "@/components/ui/calendar";
import type { ScheduleState } from "../../types/ticket-details";
import { MAX_DURATION_HOURS, isDurationExceeded, formatDateWithOffset, getInitialStartDate, getTimezoneFromCookie, now, yyyy, mm, dd, formattedDate } from "../../lib/ticket-details-utils";
import type { TravelModeType } from "../../lib/ticket-details-utils";
import { formatToISTDateOnly, formatToISTTimeOnly, cn } from "@/lib/utils";
import RecurringVisitDialog from "../helpers/recurring-visit-dialog";
import ServiceCatalogDialog from "../helpers/service-catalog-dialog";

interface ScheduleVisitViewProps {
  ticket: TicketDetails | null;
  onVisitCreated?: () => void;
}

export default function ScheduleVisitView({ ticket, onVisitCreated }: ScheduleVisitViewProps) {
  const [frList, setFrList] = useState<any>(null);
  const [frLoading, setFrLoading] = useState(false);
  const [frError, setFrError] = useState<string | null>(null);
  const [dropdownData, setDropdownData] = useState<any>(null);
  const [dropdownLoading, setDropdownLoading] = useState(false);
  // ComboBox state
  const [locationType, setLocationType] = useState<string>("base"); // Home Location default
  const [group, setGroup] = useState<string>("");
  const [skill, setSkill] = useState<string>("");
  const [proficiency, setProficiency] = useState<string>("");
  // Near ticket location filter
  const [nearTicket, setNearTicket] = useState(true); // ON by default
  const [radius, setRadius] = useState(25); // default radius
  const [manualSearch, setManualSearch] = useState(0); // explicit search trigger
  const [start, setStart] = React.useState<Date | undefined>(() => getInitialStartDate(15));
  const [end, setEnd] = React.useState<Date | undefined>();
  // dialog control for more than 8 hours visit scheduling
  const [showDialog, setShowDialog] = React.useState(false);
  const [pendingEnd, setPendingEnd] = React.useState<Date | null>(null);
  // Assign Agent state
  const [assignedAgent, setAssignedAgent] = useState<string>("");
  const [travelMode, setTravelMode] = React.useState<TravelModeType>("DRIVING");
  // Reset key for forcing Calendar24 remount
  const [resetKey, setResetKey] = useState<number>(0);
  //check field agent availability toggle
  const [checkAvailability, setCheckAvailability] = useState(false);
  // Confirm visit loading state
  const [confirmingVisit, setConfirmingVisit] = useState(false);
  // Expanded calendar dialog state
  const [expandedCalendar, setExpandedCalendar] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  
  // Map agent info state
  const [mapAgentInfo, setMapAgentInfo] = useState<{
    agent: any | null;
    eta: string | null;
    loading: boolean;
    error: string | null;
    summary?: string;
    distance?: string;
    distanceMeters?: number;
    etaSeconds?: number;
    estimatedArrivalTime?: string;
    hasTraffic?: boolean;
    transitFare?: string;
    transitCurrency?: string;
    allRoutes?: Array<{
      index: number;
      summary: string;
      eta: string;
      etaValue: number;
      distance: string;
      distanceMeters: number;
      fare?: string;
      currency?: string;
    }>;
    selectedRouteIndex?: number;
  }>({
    agent: null,
    eta: null,
    loading: false,
    error: null,
    selectedRouteIndex: 0,
  });

  // Associated assets state
  const [associatedAssets, setAssociatedAssets] = useState<AssociatedAsset[]>([]);
  const [associatedAssetsLoading, setAssociatedAssetsLoading] = useState(false);
  const [associatedAssetsError, setAssociatedAssetsError] = useState<string | null>(null);

  // User access permissions state
  const [userAccessPermissions, setUserAccessPermissions] = useState<UserAccessPermissions | null>(null);
  const [userAccessPermissionsLoading, setUserAccessPermissionsLoading] = useState(false);
  const [userAccessPermissionsError, setUserAccessPermissionsError] = useState<string | null>(null);

  // Best Match AI state
  const [showBestMatchDialog, setShowBestMatchDialog] = useState(false);
  const [bestMatchPreferredTime, setBestMatchPreferredTime] = useState<Date | undefined>();
  const [bestMatchAgents, setBestMatchAgents] = useState<BestMatchAgent[]>([]);
  const [bestMatchLoading, setBestMatchLoading] = useState(false);
  const [selectedBestMatchAgent, setSelectedBestMatchAgent] = useState<string>("");
  const [bestMatchScheduling, setBestMatchScheduling] = useState(false);
  const [bestMatchScheduled, setBestMatchScheduled] = useState(false);

  // AutoSchedule AI state
  const [showAutoScheduleDialog, setShowAutoScheduleDialog] = useState(false);
  const [autoScheduleLoading, setAutoScheduleLoading] = useState(false);
  const [autoScheduleScheduled, setAutoScheduleScheduled] = useState(false);

  // Recurring Visit state
  const [showRecurringDialog, setShowRecurringDialog] = useState(false);

  // Service Catalog state
  const [showServiceCatalogDialog, setShowServiceCatalogDialog] = useState(false);

  // Memoized agent options for ComboBox
  const agentOptions = useMemo(() => {
    if (!frList?.data || !Array.isArray(frList.data)) return [];
    return frList.data.map((agent: any) => ({
      label: agent.field_rep_name,
      value: String(agent.agent_id),
      meta: {
        visits: agent.visits,
        status: agent.status,
      },
    }));
  }, [frList]);

  // Validation: can confirm visit only if required fields are filled
  const canConfirmVisit = useMemo(() => {
    return !!assignedAgent && !!start && !!end;
  }, [assignedAgent, start, end]);

  // Minimum allowed end date (start + 1 hour)
  const minEndDateTime = useMemo(() => {
    if (!start) return undefined;
    return new Date(start.getTime() + MIN_VISIT_DURATION_MINUTES * 60 * 1000);
  }, [start]);

  // Calculating minOffsetMinutes for End Calendar24 (offset from now to start + 1 hour)
  const endMinOffsetMinutes = useMemo(() => {
    if (!start) return 60; // default 1 hour from now if no start
    const minEndTime = start.getTime() + MIN_VISIT_DURATION_MINUTES * 60 * 1000;
    const offsetMs = minEndTime - Date.now();
    return Math.max(0, Math.ceil(offsetMs / (60 * 1000)));
  }, [start]);

  const memoizedTicketLocation = React.useMemo(() => {
    if (!ticket?.location_address) return null;

    return {
      lat: Number(ticket.location_address.latitude),
      lng: Number(ticket.location_address.longitude),
      address: ticket.location_address.location_name || "",
    };
  }, [
    ticket?.location_address?.latitude,
    ticket?.location_address?.longitude,
    ticket?.location_address?.location_name,
  ]);

  const plansConfig = React.useMemo(() => getPlansConfigFromCookie(), []);
  // Feature flag selectors
  const showServiceCatalog = useMemo(() => {
    return (
      !!ticket?.sc_name &&
      plansConfig?.features?.service_catalog?.service_catalog === 1 &&
      userAccessPermissions?.service_catalog_manual_flow === true
    );
  }, [ticket?.sc_name, plansConfig, userAccessPermissions?.service_catalog_manual_flow]);

  const showRecurring = useMemo(() => {
    return plansConfig?.features?.scheduling?.recurring_visit_enabled === 1;
  }, [plansConfig]);

  const showAutoSchedule = useMemo(() => {
    return plansConfig?.features?.scheduling?.is_auto_schedule_visit === 1;
  }, [plansConfig]);

  const showBestMatch = useMemo(() => {
    return plansConfig?.features?.scheduling?.is_best_match === 1;
  }, [plansConfig]);

  // Best Match derived values
  const preferredTimeLimit = useMemo(() => {
    return userAccessPermissions?.preferred_time_limit ?? 60;
  }, [userAccessPermissions?.preferred_time_limit]);

  const visitDuration = useMemo(() => {
    return userAccessPermissions?.visit_time_interval ?? 120;
  }, [userAccessPermissions?.visit_time_interval]);

  const minRatingFilter = useMemo(() => {
    return userAccessPermissions?.auto_schedule?.include_rating ?? 0;
  }, [userAccessPermissions?.auto_schedule?.include_rating]);

  const includeAllIfNotFound = useMemo(() => {
    return userAccessPermissions?.auto_schedule?.include_all_if_not_found ?? false;
  }, [userAccessPermissions?.auto_schedule?.include_all_if_not_found]);

  // AutoSchedule AI derived values
  const scheduleWorkOrderForTime = useMemo(() => {
    return userAccessPermissions?.auto_schedule?.schedule_work_order_for_time ?? 30;
  }, [userAccessPermissions?.auto_schedule?.schedule_work_order_for_time]);

  const scheduleWorkOrderAfterTime = useMemo(() => {
    return userAccessPermissions?.auto_schedule?.schedule_work_order_after_time ?? 120;
  }, [userAccessPermissions?.auto_schedule?.schedule_work_order_after_time]);

  // Recurring Visit derived values
  const maxRecurringVisits = useMemo(() => {
    return userAccessPermissions?.recurring_visit_days ?? 30;
  }, [userAccessPermissions?.recurring_visit_days]);

  // Payment configuration for AutoSchedule AI
  const autoSchedulePaymentConfig = useMemo(() => ({
    fullPartial: true, // Full payment by default
    isPaymentRequired: false,
    paymentAmount: 0,
    remainingAmount: 0,
    advancedAmount: 0,
    postWorkOrderCompletion: false,
  }), []);

  const filteredBestMatchAgents = useMemo(() => {
    if (!bestMatchAgents || bestMatchAgents.length === 0) return [];
    // Filter agents by minimum rating
    const filtered = bestMatchAgents.filter(agent => (agent.rating ?? 0) >= minRatingFilter);
    // If no agents pass the filter and includeAllIfNotFound is true, return all
    if (filtered.length === 0 && includeAllIfNotFound) {
      return bestMatchAgents;
    }
    return filtered;
  }, [bestMatchAgents, minRatingFilter, includeAllIfNotFound]);

  const showNoAgentsFallback = useMemo(() => {
    return !bestMatchLoading && bestMatchAgents.length > 0 && filteredBestMatchAgents.length === 0 && !includeAllIfNotFound;
  }, [bestMatchLoading, bestMatchAgents, filteredBestMatchAgents, includeAllIfNotFound]);


  // Centralized payload builder for frListLocation
  function buildFrListPayload({ locationType, group, ticket, formattedDate, selectedTz, nearTicket, radius, skill, proficiency, from_date, to_date, }:
    { locationType: string; group: string; ticket: TicketDetails; formattedDate: string; selectedTz: string; nearTicket: boolean; radius: number; skill?: string; proficiency?: string; from_date?: string; to_date?: string }) {
    const payload: any = {
      fr_location: getFrLocationFromSelection(locationType),
      gd_schedular: true,
      group_name: group,
      latitude: ticket.location_address?.latitude,
      longitude: ticket.location_address?.longitude,
      reported_by: ticket.requestor_info?.id,
      scheduled_date: formattedDate,
      time_availability: false,
      timezone: selectedTz,
      ...(nearTicket ? { radius } : {}),
    };
    if (skill) payload.skills = Number(skill);
    if (proficiency) payload.proficiency = proficiency;
    if (from_date) payload.from_date = from_date;
    if (to_date) payload.to_date = to_date;
    return payload;
  }

  // Centralized payload builder for scheduleVisit API (extensible for future flows)
  function buildScheduleVisitPayload({ ticketId, assignedAgentId, startDate, endDate, timezone, groupId, }: { ticketId: number; assignedAgentId: number; startDate: Date; endDate: Date; timezone: string; groupId?: string; }) {
    const payload: Record<string, any> = {
      ticket_id: ticketId,
      status: "Open",
      assigned_agent_id: assignedAgentId,
      date: startDate.toISOString().split("T")[0], // YYYY-MM-DD
      expected_start_time: startDate.toISOString(),
      expected_end_time: endDate.toISOString(),
      timezone,
    };
    if (groupId) payload.group_id = groupId;
    return payload;
  }

  // When skill is cleared, also clear proficiency
  useEffect(() => {
    if (!skill) setProficiency("");
  }, [skill]);

  // Clear assignedAgent if not in agentOptions
  useEffect(() => {
    if (
      assignedAgent &&
      !agentOptions.some((opt: { value: string }) => opt.value === assignedAgent)
    ) {
      setAssignedAgent("");
    }
  }, [agentOptions]);

  const token = authUtils.getToken();

  const selectedTz = getTimezoneFromCookie();


  useEffect(() => {
    if (!ticket) return;

    const fetchData = async () => {
      setFrLoading(true);
      setFrError(null);
      setDropdownLoading(true);
      setAssociatedAssetsLoading(true);
      setAssociatedAssetsError(null);
      setUserAccessPermissionsLoading(true);
      setUserAccessPermissionsError(null);
      toast.loading("Searching for field agents…", { id: "fr-loading" });
      try {
        if (!token) throw new Error("Missing auth token");
        const payload = buildFrListPayload({ locationType, group, ticket, formattedDate, selectedTz, nearTicket, radius, skill, proficiency, });
        const [frResponse, dropdownResponse, assetsResponse, userAccessResponse] = await Promise.all([
          frListLocation(token, payload),
          getTicketDropdownV2(token),
          getAssociatedAssets(token, ticket.id),
          getUserAccessPermissions(token),
        ]);
        setFrList(frResponse);
        setDropdownData(dropdownResponse?.data?.[0] || {});
        setAssociatedAssets(assetsResponse?.data || []);
        setUserAccessPermissions(userAccessResponse?.data?.[0] || null);
        if (frResponse && frResponse.status && Array.isArray(frResponse.data)) {
          toast.success(`${frResponse.data.length} field agents found based on your selected criteria`, { id: "fr-loading" });
        } else {
          toast.error("No field agents found", { id: "fr-loading" });
        }
      } catch (err) {
        console.error(err);
        setFrError("Failed to fetch field resources");
        setDropdownData(null);
        setAssociatedAssetsError("Failed to fetch associated assets");
        setAssociatedAssets([]);
        setUserAccessPermissionsError("Failed to fetch user access permissions");
        setUserAccessPermissions(null);
        toast.error("Failed to fetch field agents", { id: "fr-loading" });
      } finally {
        setFrLoading(false);
        setDropdownLoading(false);
        setAssociatedAssetsLoading(false);
        setUserAccessPermissionsLoading(false);
      }
    };

    fetchData();
  }, [ticket, locationType, group, skill, proficiency, manualSearch]);

  // Handler for the toggle switch
  const handleCheckAvailabilityToggle = async (checked: boolean) => {
    setCheckAvailability(checked);
    setFrError(null);
    setFrLoading(true);
    toast.loading("Searching for field agents…", { id: "fr-loading" });
    try {
      let payload;
      if (checked) {
        if (!start || !end) return;
        payload = buildFrListPayload({ locationType, group, ticket: ticket!, formattedDate, selectedTz, nearTicket, radius, skill, proficiency, from_date: formatDateWithOffset(start), to_date: formatDateWithOffset(end), });
      } else {
        // toggled off: call without from_date/to_date
        payload = buildFrListPayload({ locationType, group, ticket: ticket!, formattedDate, selectedTz, nearTicket, radius, skill, proficiency, });
      }
      if (token) {
        const frResponse = await frListLocation(token, payload);
        setFrList(frResponse);
        if (frResponse && frResponse.status && Array.isArray(frResponse.data)) {
          toast.success(`${frResponse.data.length} field agents found based on your selected criteria`, { id: "fr-loading" });
        } else {
          toast.error("No field agents found", { id: "fr-loading" });
        }
      } else {
        toast.error("Authentication token missing. Cannot search for field agents.", { id: "fr-loading" });
      }
    } catch (err) {
      setFrError("Failed to fetch field resources");
      toast.error("Failed to fetch field agents", { id: "fr-loading" });
    } finally {
      setFrLoading(false);
    }
  };

  const handleNearTicketToggle = (checked: boolean) => {
    setNearTicket(checked);

    // If turning OFF → refetch immediately without radius
    if (!checked) {
      setManualSearch(prev => prev + 1);
    }
  };

  function handleStartChange(date?: Date) {
    setStart(date);

    // If end exists and becomes invalid (less than 1 hour from new start), reset it
    if (end && date) {
      const minEnd = new Date(date.getTime() + MIN_VISIT_DURATION_MINUTES * 60 * 1000);
      if (end < minEnd) {
        setEnd(undefined);
      }
    }
  }

  function handleEndChange(date?: Date) {
    if (!start || !date) {
      setEnd(date);
      return;
    }

    // Validate minimum 1 hour gap
    if (minEndDateTime && date < minEndDateTime) {
      toast.error("Expected End must be at least 1 hour after Expected Start.");
      return;
    }

    if (isDurationExceeded(start, date)) {
      setPendingEnd(date);
      setShowDialog(true);
      return;
    }

    setEnd(date);
  }

  function handleConfirmLongDuration() {
    if (pendingEnd) {
      setEnd(pendingEnd);
    }
    setPendingEnd(null);
    setShowDialog(false);
  }

  function handleCancelLongDuration() {
    // clear end date/time
    setEnd(undefined);
    // forces Calendar24 (end picker) to reset UI
    setResetKey(prev => prev + 1);
    setPendingEnd(null);
    setShowDialog(false);
  }

  function handleClearAll() {
    // Reset Field Agent Eligibility selections
    setLocationType("base");
    setGroup("");
    setSkill("");
    setProficiency("");
    setNearTicket(true);
    setRadius(25);

    // Reset Schedule & Assignment selections
    setStart(undefined);
    setEnd(undefined);
    setAssignedAgent("");
    // Force Calendar24 components to remount by changing key
    setResetKey(prev => prev + 1);
  }

  // Handler for Confirm Visit button
  async function handleConfirmVisit() {
    if (!canConfirmVisit || !ticket?.id || !token) {
      toast.error("Please fill all required fields before confirming the visit.");
      return;
    }

    setConfirmingVisit(true);
    toast.loading("Scheduling your visit...", { id: "schedule-visit" });

    try {
      const payload = buildScheduleVisitPayload({
        ticketId: ticket.id,
        assignedAgentId: Number(assignedAgent),
        startDate: start!,
        endDate: end!,
        timezone: selectedTz,
        groupId: group || undefined,
      });

      const response = await scheduleVisit(token, payload);

      if (response.status && response.data?.[0]) {
        const visit = response.data[0];
        const agentName = visit.assigned_user?.full_name || "Field Agent";
        const visitDate = formatToISTDateOnly(visit.expected_start_time);
        const visitTime = formatToISTTimeOnly(visit.expected_start_time);
        toast.success(
          `Visit #${visit.id} scheduled successfully! ${agentName} is assigned and will reach ${ticket?.location_address?.location_name || "the location"} on ${visitDate} at ${visitTime}`,
          { id: "schedule-visit", duration: 8000 }
        );
        handleClearAll();
        // Notify parent to refresh ticket data
        onVisitCreated?.();
      } else {
        toast.error(response.error?.message || "Failed to schedule visit. Please try again.", { id: "schedule-visit" });
      }
    } catch (err: any) {
      console.error("Error scheduling visit:", err);
      toast.error(err?.message || "Error scheduling visit. Please try again.", { id: "schedule-visit" });
    } finally {
      setConfirmingVisit(false);
    }
  }

  // Best Match AI handlers
  function handleOpenBestMatchDialog() {
    // Initialize preferred time with the minimum allowed time
    const minTime = getMinPreferredTime(preferredTimeLimit, 15);
    setBestMatchPreferredTime(minTime);
    setBestMatchAgents([]);
    setSelectedBestMatchAgent("");
    setBestMatchScheduled(false);
    setShowBestMatchDialog(true);
  }

  function handleCloseBestMatchDialog() {
    setShowBestMatchDialog(false);
    setBestMatchPreferredTime(undefined);
    setBestMatchAgents([]);
    setSelectedBestMatchAgent("");
    setBestMatchLoading(false);
    setBestMatchScheduling(false);
    setBestMatchScheduled(false);
  }

  async function handleBestMatchSearch() {
    if (!bestMatchPreferredTime || !ticket?.id || !token) {
      toast.error("Please select a preferred time");
      return;
    }

    setBestMatchLoading(true);
    setBestMatchAgents([]);
    setSelectedBestMatchAgent("");
    toast.loading("Finding best match agents...", { id: "best-match" });

    try {
      const response = await getBestMatchAgents(token, {
        preferred_time: formatDateToUTC(bestMatchPreferredTime),
        ticket_id: ticket.id,
        timezone: selectedTz,
      });

      if (response.status && response.data && Array.isArray(response.data)) {
        // Flatten the nested array structure
        const agents = response.data.flat();
        setBestMatchAgents(agents);
        if (agents.length > 0) {
          toast.success(`Found ${agents.length} matching agents`, { id: "best-match" });
        } else {
          toast.info("No matching agents found for the selected time", { id: "best-match" });
        }
      } else {
        toast.error(response.error?.message || "Failed to find matching agents", { id: "best-match" });
      }
    } catch (err: any) {
      console.error("Error finding best match:", err);
      toast.error(err?.message || "Error finding best match agents", { id: "best-match" });
    } finally {
      setBestMatchLoading(false);
    }
  }

  async function refreshFrList() {
    if (!ticket || !token) return;
    try {
      const payload = buildFrListPayload({ locationType, group, ticket, formattedDate, selectedTz, nearTicket, radius, skill, proficiency });
      const frResponse = await frListLocation(token, payload);
      setFrList(frResponse);
    } catch (err) {
      console.error("Error refreshing FR list:", err);
    }
  }

  async function handleBestMatchAssign() {
    if (!selectedBestMatchAgent || !bestMatchPreferredTime || !ticket?.id || !token) {
      toast.error("Please select an agent to assign");
      return;
    }

    setBestMatchScheduling(true);
    toast.loading("Scheduling visit with selected agent...", { id: "best-match-schedule" });

    try {
      // Calculate end time based on visit duration
      const endTime = new Date(bestMatchPreferredTime.getTime() + visitDuration * 60 * 1000);

      const payload = buildScheduleVisitPayload({
        ticketId: ticket.id,
        assignedAgentId: Number(selectedBestMatchAgent),
        startDate: bestMatchPreferredTime,
        endDate: endTime,
        timezone: selectedTz,
        groupId: group || undefined,
      });

      const response = await scheduleVisit(token, payload);

      if (response.status && response.data?.[0]) {
        const visit = response.data[0];
        const agentName = visit.assigned_user?.full_name || "Field Agent";
        const visitDate = formatToISTDateOnly(visit.expected_start_time);
        const visitTime = formatToISTTimeOnly(visit.expected_start_time);

        setBestMatchScheduled(true);
        toast.success(
          `Visit #${visit.id} scheduled! ${agentName} assigned for ${visitDate} at ${visitTime}`,
          { id: "best-match-schedule", duration: 8000 }
        );

        // Refresh the FR list to reflect the new visit
        await refreshFrList();
        // Notify parent to refresh ticket data
        onVisitCreated?.();
      } else {
        toast.error(response.error?.message || "Failed to schedule visit", { id: "best-match-schedule" });
      }
    } catch (err: any) {
      console.error("Error scheduling visit:", err);
      toast.error(err?.message || "Error scheduling visit", { id: "best-match-schedule" });
    } finally {
      setBestMatchScheduling(false);
    }
  }

  // AutoSchedule AI handlers
  function handleOpenAutoScheduleDialog() {
    setAutoScheduleScheduled(false);
    setShowAutoScheduleDialog(true);
  }

  function handleCloseAutoScheduleDialog() {
    setShowAutoScheduleDialog(false);
    setAutoScheduleLoading(false);
    setAutoScheduleScheduled(false);
  }

  async function handleAutoScheduleSubmit() {
    if (!ticket?.id || !token) {
      toast.error("Missing ticket or authentication");
      return;
    }

    setAutoScheduleLoading(true);
    toast.loading("Broadcasting work order...", { id: "auto-schedule" });

    try {
      const payload: AutoScheduleVisitRequest = {
        ticket_id: ticket.id,
        timezone: selectedTz,
        is_payment_required: autoSchedulePaymentConfig.isPaymentRequired,
        payment_type: autoSchedulePaymentConfig.fullPartial ? "Full" : "Partial",
        payment_amount: autoSchedulePaymentConfig.paymentAmount,
        remaining_amount: autoSchedulePaymentConfig.remainingAmount,
        advanced_amount: autoSchedulePaymentConfig.advancedAmount,
      };

      const response = await autoScheduleVisit(token, payload);

      if (response.status && response.data?.[0]?.status === "Success") {
        setAutoScheduleScheduled(true);
        toast.success("Work order broadcasted successfully!", { id: "auto-schedule", duration: 8000 });
        await refreshFrList();
        // Notify parent to refresh ticket data
        onVisitCreated?.();
      } else {
        toast.error(response.error?.msg || "Failed to broadcast work order", { id: "auto-schedule" });
      }
    } catch (err: any) {
      console.error("Error in auto schedule:", err);
      toast.error(err?.message || "Error broadcasting work order", { id: "auto-schedule" });
    } finally {
      setAutoScheduleLoading(false);
    }
  }

  return (
    <div className="w-full flex flex-col overflow-hidden">
      {/* ================= HEADER ================= */}
      <Card className="w-full py-3 sticky top-0 z-30 bg-background shadow-md overflow-hidden">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between px-4 md:px-6">
          {/* Left: Ticket / Visit Context */}
          <div className="flex items-center gap-3 min-w-0 shrink-0">
            {/* Icon Avatar */}
            <Avatar className="h-10 w-10 bg-primary/10 shrink-0">
              <AvatarFallback className="bg-transparent">
                <Wrench className="h-6 w-6 text-primary" />
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col min-w-0">
              <h3 className="text-sm font-semibold text-foreground truncate">
                Schedule Visit • Ticket #{ticket?.id || "—"}
              </h3>
              <h3 className="text-xs font-semibold text-foreground truncate max-w-[200px] sm:max-w-[300px]">
                <span className="text-muted-foreground">Technician Required at</span> {ticket?.location_address?.location_name || "—"}
              </h3>
            </div>
          </div>

          {/* Right: Primary Actions */}
          <div className="flex flex-wrap items-center gap-2 justify-start lg:justify-end">
            {showRecurring && (
              <Button variant="outline" size="sm" className="whitespace-nowrap" onClick={() => setShowRecurringDialog(true)}>
                Recurring Visits
              </Button>
            )}

            {/* Recurring Visit Dialog */}
            <RecurringVisitDialog
              open={showRecurringDialog}
              onOpenChange={setShowRecurringDialog}
              ticket={ticket}
              assignedAgent={assignedAgent}
              setAssignedAgent={setAssignedAgent}
              agentOptions={agentOptions}
              group={group}
              timezone={selectedTz}
              maxVisits={maxRecurringVisits}
              onSuccess={() => {
                refreshFrList();
                onVisitCreated?.();
              }}
              serviceCatalogManualFlow={userAccessPermissions?.service_catalog_manual_flow}
              scName={ticket?.sc_name}
            />

            {showAutoSchedule && (ticket?.total_visit_count !== ticket?.close_visit_count ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <span>
                    <Button
                      variant="outline"
                      size="sm"
                      className="whitespace-nowrap"
                      disabled
                      tabIndex={-1}
                    >
                      AutoSchedule AI
                    </Button>
                  </span>
                </TooltipTrigger>
                <TooltipContent sideOffset={6} className="max-w-xs text-center">
                  AutoSchedule AI works only when there are no open tickets against the parent ticket.
                </TooltipContent>
              </Tooltip>
            ) : (
              <Button variant="outline" size="sm" className="whitespace-nowrap" onClick={handleOpenAutoScheduleDialog}>
                AutoSchedule AI
              </Button>
            )
            )}
            {/* AutoSchedule AI Dialog */}
            <Dialog open={showAutoScheduleDialog} onOpenChange={setShowAutoScheduleDialog}>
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
                  <Button variant="outline" onClick={handleCloseAutoScheduleDialog}>
                    {autoScheduleScheduled ? "Close" : "Cancel"}
                  </Button>
                  {!autoScheduleScheduled && (
                    <Button onClick={handleAutoScheduleSubmit} disabled={autoScheduleLoading}>
                      {autoScheduleLoading ? "Broadcasting..." : "Broadcast Visit"}
                    </Button>
                  )}
                </DialogFooter>
              </DialogContent>
            </Dialog>

            {showBestMatch && (
              <Button variant="outline" size="sm" className="whitespace-nowrap" onClick={handleOpenBestMatchDialog}>
                Best Match AI
              </Button>
            )}
            {/* Best Match AI Dialog */}
                <Dialog open={showBestMatchDialog} onOpenChange={setShowBestMatchDialog}>
                  <DialogContent className="sm:max-w-[600px] max-h-[100vh] overflow-y-auto overflow-x-visible">
                    <DialogHeader className="gap-2 sticky top-0 bg-background">
                      <DialogTitle className="text-base font-semibold">
                        Best Match AI 
                      </DialogTitle>
                      <DialogDescription className="text-sm text-muted-foreground leading-relaxed">
                        AI-powered job assignment that matches the right technician using real-time location, skills, availability, and parts.
                      </DialogDescription>
                    </DialogHeader>

                    <div className="py-4 space-y-4 overflow-y-auto">
                      {/* Preferred Time Picker */}
                      {!bestMatchScheduled && (
                        <div className="space-y-2 relative z-50">
                          <label className="text-sm font-medium">Preferred Time</label>
                          <div className="relative mt-2">
                            <Calendar24
                              key={`best-match-time-${resetKey}`}
                              value={bestMatchPreferredTime}
                              onChange={setBestMatchPreferredTime}
                              constraints={{ minOffsetMinutes: preferredTimeLimit, minuteStep: 15 }}
                            />
                            <div className="text-xs text-muted-foreground mt-2">
                              Note: Preferred time should be {preferredTimeLimit} minutes more than current time.
                            </div>
                          </div>
                        </div>
                      )}


                      {/* Search & Clear Buttons */}
                      {!bestMatchScheduled && (
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            onClick={() => setBestMatchPreferredTime(undefined)}
                            disabled={bestMatchLoading}
                            className="flex-1"
                          >
                            Clear
                          </Button>
                          <Button
                            onClick={handleBestMatchSearch}
                            disabled={!bestMatchPreferredTime || bestMatchLoading}
                            className="flex-1"
                          >
                            {bestMatchLoading ? "Finding Best Match..." : "Find Best Match"}
                          </Button>
                        </div>
                      )}

                        {/* Agent Results */}
                        {!bestMatchScheduled && filteredBestMatchAgents.length > 0 && (
                          <div className="space-y-2">
                            <label className="text-sm font-medium">Select Agent</label>
                            <ScrollArea className="h-[200px] rounded-md border p-2">
                              <RadioGroup
                                value={selectedBestMatchAgent}
                                onValueChange={setSelectedBestMatchAgent}
                                className="space-y-2"
                              >
                              {filteredBestMatchAgents.map((agent) => (
                                <div
                                  key={agent.agent_id}
                                  className="flex items-center space-x-3 p-2 rounded-md hover:bg-muted/50 cursor-pointer"
                                >
                                  <RadioGroupItem
                                    value={String(agent.agent_id)}
                                    id={`agent-${agent.agent_id}`}
                                  />
                                  <label
                                    htmlFor={`agent-${agent.agent_id}`}
                                    className="flex-1 cursor-pointer"
                                  >
                                    <div className="flex items-center justify-between">
                                      <span className="text-sm font-medium">
                                        {agent.field_rep_name}
                                      </span>
                                      <Badge variant="secondary" className="text-xs">
                                        ⭐ {agent.rating?.toFixed(1) ?? "N/A"}
                                      </Badge>
                                    </div>
                                    {agent.skills && agent.skills.length > 0 && (
                                      <div className="flex flex-wrap gap-1 mt-1">
                                        {agent.skills.map((skill, idx) => (
                                          <Badge key={idx} variant="outline" className="text-xs">
                                            {skill.name} ({skill.proficiency})
                                          </Badge>
                                        ))}
                                      </div>
                                    )}
                                  </label>
                                </div>
                              ))}
                            </RadioGroup>
                          </ScrollArea>
                        </div>
                      )}

                      {/* No Agents Fallback */}
                      {showNoAgentsFallback && (
                        <div className="text-center py-4 text-sm text-muted-foreground">
                          <p>No agents meet the minimum rating requirement of {minRatingFilter} stars.</p>
                          <p className="mt-1">Try a different time or adjust the rating filter in settings.</p>
                        </div>
                      )}

                      {/* No Results Message */}
                      {!bestMatchLoading && bestMatchAgents.length === 0 && !showNoAgentsFallback && selectedBestMatchAgent === "" && bestMatchPreferredTime && (
                        <div className="text-center py-4 text-sm text-muted-foreground">
                          Click &quot;Find Best Match&quot; to let AI choose the best available agents.
                        </div>
                      )}

                      {/* Success Message */}
                      {bestMatchScheduled && (
                        <div className="text-center py-6 space-y-2">
                          <div className="text-4xl">✅</div>
                          <p className="text-sm font-medium text-green-600 dark:text-green-400">
                            Visit scheduled successfully!
                          </p>
                          <p className="text-xs text-muted-foreground">
                            The agent has been assigned and the visit is now scheduled.
                          </p>
                        </div>
                      )}
                    </div>

                    <DialogFooter className="flex flex-col-reverse sm:flex-row sm:justify-between gap-2">
                      <Button variant="outline" onClick={handleCloseBestMatchDialog}>
                        {bestMatchScheduled ? "Close" : "Cancel"}
                      </Button>
                      {!bestMatchScheduled && (
                        <Button
                          onClick={handleBestMatchAssign}
                          disabled={!selectedBestMatchAgent || bestMatchScheduling}
                        >
                          {bestMatchScheduling ? "Scheduling..." : "Assign Agent"}
                        </Button>
                      )}
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
            {showServiceCatalog && (
              <Button variant="outline" size="sm" className="whitespace-nowrap" onClick={() => setShowServiceCatalogDialog(true)}>
                Service Catalog
              </Button>
            )}
            {/* Service Catalog Dialog */}
            <ServiceCatalogDialog
              open={showServiceCatalogDialog}
              onOpenChange={setShowServiceCatalogDialog}
              ticket={ticket}
              onSuccess={() => {
                refreshFrList();
                onVisitCreated?.();
              }}
            />

            <Button variant="outline" size="sm" className="whitespace-nowrap" onClick={handleClearAll}>
              Clear All
            </Button>
            <Button
              size="sm"
              className="whitespace-nowrap"
              disabled={!canConfirmVisit || confirmingVisit}
              onClick={handleConfirmVisit}
            >
              {confirmingVisit ? "Scheduling..." : "Confirm Visit"}
            </Button>
          </div>
        </div>
      </Card>


      {/* ================= PAGE BODY ================= */}
      <main className="flex-1 px-2 sm:px-4 md:px-1 py-6 overflow-x-hidden">
        <div className="flex flex-col lg:flex-row gap-2 lg:gap-4 items-stretch transition-all duration-300">
          {/* ================= MAIN COLUMN ================= */}
          <section className={cn("flex flex-col gap-4 min-w-0 overflow-hidden transition-all duration-300", sidebarCollapsed ? "flex-1" : "flex-1 lg:flex-[1]")}>

            <Card className="w-full py-2">
              <div className="p-3 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-bold text-foreground">
                    Field Agent Eligibility
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-sm text-foreground tracking-tight font-semibold">
                      Near Ticket Location
                    </span>
                    <Switch
                      checked={nearTicket}
                      onCheckedChange={handleNearTicketToggle}
                    />
                  </div>
                </div>

                {/* Responsive grid: 3 columns if no proficiency, 4 if proficiency shown */}
                <div
                  className={cn(
                    "grid grid-cols-1 sm:grid-cols-2 gap-4 mt-1",
                    skill ? "xl:grid-cols-4" : "xl:grid-cols-3"
                  )}
                >
                  <div className="min-w-0 flex flex-col gap-1.5">
                    <Label className="text-xs font-medium text-foreground">Location Type</Label>
                    <ComboBox
                      options={LOCATION_TYPE_OPTIONS}
                      value={locationType}
                      onChange={(value: string | null) => setLocationType(value ?? "")}
                      placeholder="Select Location Type"
                      disabled={dropdownLoading}
                      className="w-full"
                    />
                  </div>
                  <div className="min-w-0 flex flex-col gap-1.5">
                    <Label className="text-xs font-medium text-foreground">Group</Label>
                    <ComboBox
                      options={toComboBoxOptions(
                        dropdownData?.group_data,
                        "group_id",
                        "name",
                        ["group_id"]
                      )}
                      value={group}
                      onChange={(value: string | null) => setGroup(value ?? "")}
                      placeholder="Select Group"
                      disabled={dropdownLoading}
                      className="w-full"
                    />
                  </div>
                  <div className="min-w-0 flex flex-col gap-1.5">
                    <Label className="text-xs font-medium text-foreground">Skill</Label>
                    <ComboBox
                      options={toComboBoxOptions(
                        dropdownData?.skill_data,
                        "id",
                        "name",
                        ["description"]
                      )}
                      value={skill}
                      onChange={(value: string | null) => setSkill(value ?? "")}
                      placeholder="Select Skill"
                      disabled={dropdownLoading}
                      className="w-full"
                    />
                  </div>
                  {skill && (
                    <div className="min-w-0 flex flex-col gap-1.5">
                      <Label className="text-xs font-medium text-foreground">Proficiency</Label>
                      <ComboBox
                        options={toComboBoxOptions(
                          dropdownData?.skill_sublevel,
                          "name",
                          "name"
                        )}
                        value={proficiency}
                        onChange={(value: string | null) => setProficiency(value ?? "")}
                        placeholder="Select Proficiency"
                        disabled={dropdownLoading}
                        className="w-full"
                      />
                    </div>
                  )}
                </div>

                {nearTicket && (
                  <div className="rounded-md bg-muted/30 p-2">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">

                      {/* Helper text */}
                      <span className="text-sm text-muted-foreground">
                        Search agents within <span className="font-medium text-foreground">{radius} km</span> of the ticket location
                      </span>

                      {/* Slider + Action */}
                      <div className="flex items-center gap-2 shrink-0">
                        <Slider
                          value={[radius]}
                          onValueChange={([val]) => setRadius(val)}
                          min={5}
                          max={200}
                          step={5}
                          className="w-[160px] sm:w-[200px] [&_[data-slot=slider-track]]:h-2 [&_[data-slot=slider-range]]:h-2 [&_[data-slot=slider-thumb]]:h-5 [&_[data-slot=slider-thumb]]:w-5 [&_[data-slot=slider-thumb]]:border-2"
                        />

                        <Button
                          size="sm"
                          disabled={frLoading}
                          onClick={() => setManualSearch(prev => prev + 1)}
                          className="shrink-0"
                        >
                          <Search className="h-4 w-4" />
                        </Button>
                      </div>

                    </div>
                  </div>
                )}


              </div>
            </Card>

            <Card className="w-full py-2">
              <div className="p-3 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-bold text-foreground">
                    Schedule & Assignment
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-foreground tracking-tight font-semibold">
                      Check Field Agents Availability
                    </span>
                    <Switch
                      checked={checkAvailability}
                      onCheckedChange={handleCheckAvailabilityToggle}
                      disabled={!start || !end}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {/* Expected Start */}
                  <div className="space-y-2 min-w-0">
                    <Label className="text-xs font-medium text-foreground">Expected Start <span className="text-red-500">*</span></Label>
                    <Calendar24
                      key={`start-${resetKey}`}
                      value={start}
                      constraints={{
                        minOffsetMinutes: 0,
                        minuteStep: 15,//next nearest 15th minute
                      }}
                      onChange={handleStartChange}
                    />
                  </div>

                  {/* Expected End */}
                  <div className="space-y-2 min-w-0">
                    <Label className="text-xs font-medium text-foreground">Expected End <span className="text-red-500">*</span></Label>
                    <Calendar24
                      key={`end-${resetKey}-${start?.getTime()}`}
                      value={end}
                      constraints={{
                        minOffsetMinutes: endMinOffsetMinutes,
                        minuteStep: 15,//next nearest 15th minute
                      }}
                      onChange={handleEndChange}
                    />
                  </div>

                  {/* Field Agent ComboBox */}
                  <div className="space-y-2 min-w-0">
                    <Label className="text-xs font-medium text-foreground">Field Agent <span className="text-red-500">*</span></Label>
                    <ComboBox
                      options={agentOptions}
                      value={assignedAgent}
                      onChange={(value: string | null) => setAssignedAgent(value ?? "")}
                      placeholder={frLoading ? "Loading agents..." : "Select Field Agent"}
                      disabled={frLoading || agentOptions.length === 0}
                      className="w-full"
                    />
                  </div>
                </div>
                {/* -------- Long Duration Warning Dialog -------- */}

                <Dialog open={showDialog} onOpenChange={setShowDialog}>
                  <DialogContent className="sm:max-w-[420px]">
                    <DialogHeader className="gap-2">
                      {/* Icon + Title */}
                      <div className="flex items-center gap-2">
                        <DialogTitle className="text-base font-semibold">
                          Long Duration Visit
                        </DialogTitle>
                      </div>

                      {/* Description */}
                      <DialogDescription className="text-sm text-muted-foreground leading-relaxed">
                        You are scheduling a visit that exceeds <span className="font-medium text-foreground">8 hours</span>.
                        <br />
                        Please confirm if you want to proceed with this schedule.
                      </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="mt-4 flex flex-col-reverse sm:flex-row sm:justify-evenly gap-2">
                      <Button
                        variant="outline"
                        onClick={handleCancelLongDuration}
                      >
                        Cancel
                      </Button>

                      <Button
                        variant="default"
                        onClick={handleConfirmLongDuration}
                      >
                        Yes, Continue
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </Card>

            <Card className="w-full py-2">
              {/* Agent Availability Calendar */}
              <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-sm font-bold text-foreground">
                    Agent Availability Calendar
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => setExpandedCalendar(true)}
                    aria-label="Expand calendar"
                  >
                    <Maximize2 className="h-4 w-4" />
                  </Button>
                </div>
                <AgentAvailabilityCalendar
                  agents={frList?.data || []}
                  selectedAgentId={assignedAgent}
                  selectedStart={start}
                  selectedEnd={end}
                  onAgentSelect={(id) => setAssignedAgent(id)}
                  onTimeChange={(newStart, newEnd) => {
                    setStart(newStart);
                    setEnd(newEnd);
                  }}
                  resetKey={resetKey}
                  timezone={selectedTz}
                />
              </div>
            </Card>

            {/* Expanded Calendar Dialog */}
            <Dialog open={expandedCalendar} onOpenChange={setExpandedCalendar}>
              <DialogContent className="w-full max-w-[95vw] h-[90vh] max-h-[90vh] sm:max-w-8xl p-1 flex flex-col">
                <DialogHeader className="px-4 py-3 border-b flex-shrink-0">
                  <div className="flex items-center justify-between">
                    <DialogTitle className="text-base font-semibold">
                      Agent Availability Calendar
                    </DialogTitle>
                  </div>
                  <DialogDescription className="text-xs text-muted-foreground">
                    View and manage field agent schedules. Click on a time slot to select start/end times.
                  </DialogDescription>
                </DialogHeader>
                <div className="flex-1 overflow-auto p-4">
                  <AgentAvailabilityCalendar
                    agents={frList?.data || []}
                    selectedAgentId={assignedAgent}
                    selectedStart={start}
                    selectedEnd={end}
                    onAgentSelect={(id) => setAssignedAgent(id)}
                    onTimeChange={(newStart, newEnd) => {
                      setStart(newStart);
                      setEnd(newEnd);
                    }}
                    resetKey={resetKey}
                    timezone={selectedTz}
                    className="h-full"
                    expanded
                  />
                </div>
              </DialogContent>
            </Dialog>
          </section>

          {/* ================= SIDEBAR ================= */}
          <aside className={cn("relative transition-all duration-300 flex-shrink-0", "w-full",sidebarCollapsed ? "lg:w-18" : "lg:w-[300px] xl:w-[320px] lg:min-w-[260px]")}>
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="hidden lg:flex absolute -left-3 top-2 z-20 rounded-full bg-primary text-primary-foreground p-1 
                         hover:opacity-90 shadow-lg transition-all duration-200 items-center justify-center cursor-pointer"
              aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {sidebarCollapsed ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </button>

            {sidebarCollapsed && (
              <div
                onClick={() => setSidebarCollapsed(false)}
                className="hidden lg:flex w-full h-full cursor-pointer rounded-xl bg-card shadow-md flex-col items-center justify-center gap-3 hover:bg-accent transition-all duration-200 lg:sticky lg:top-24"
                role="button"
                aria-label="Expand sidebar"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setSidebarCollapsed(false)}
              >
                <Route className="h-6 w-6 text-primary" />
                <div className="w-6 h-1 rounded bg-primary/70" />
                <span className="text-xs font-bold text-foreground">Smart</span>
                <span className="text-xs font-bold text-foreground">Route</span>
                <span className="text-xs font-bold text-foreground">AI</span>
              </div>
            )}

            <Card className={cn("h-full overflow-hidden transition-all duration-300","lg:sticky lg:top-24", sidebarCollapsed ? "hidden lg:hidden" : "p-2")}>
              <div className="h-full flex flex-col">
                <Accordion
                  type="multiple"
                  defaultValue={["visit-location"]}
                  className="w-full flex-1"
                >
                  <AccordionItem value="visit-location">
                    <AccordionTrigger>
                      Visit Location
                    </AccordionTrigger>
                    <AccordionContent>
                      {/* Map and location details */}
                      <div className="mb-3">
                        {memoizedTicketLocation && (
                          <TicketAgentsMap
                            ticketLocation={memoizedTicketLocation}
                            travelMode={travelMode}
                            departureTime={start}
                            agents={Array.isArray(frList?.data)
                              ? frList.data.map((agent: any) => ({
                                agent_id: agent.agent_id,
                                lat: agent.current_latitude || agent.base_latitude,
                                lng: agent.current_longitude || agent.base_longitude,
                                name: agent.field_rep_name,
                                status: agent.status,
                              }))
                              : []
                            }
                            selectedRouteIndex={mapAgentInfo.selectedRouteIndex}
                            onAgentRouteChange={setMapAgentInfo}
                          />
                        )}


                      </div>
                      <div className="mt-3 rounded-xl border bg-muted/30 p-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-normal text-muted-foreground">
                            Route Mode
                          </span>

                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="outline" size="sm" className="h-7 px-2 gap-1 text-xs">
                                <ChevronDown className="h-3 w-3" />
                                {travelMode === "DRIVING" && "Driving"}
                                {travelMode === "WALKING" && "Walking"}
                                {travelMode === "TWO_WHEELER" && "Two Wheeler"}
                                {travelMode === "TRANSIT" && "Public"}
                              </Button>
                            </DropdownMenuTrigger>

                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => setTravelMode("DRIVING")}>
                                <Car className="h-4 w-4 mr-2" /> Driving
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => setTravelMode("WALKING")}>
                                <Footprints className="h-4 w-4 mr-2" /> Walking
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => setTravelMode("TWO_WHEELER")}>
                                <Bike className="h-4 w-4 mr-2" /> Two Wheeler
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => setTravelMode("TRANSIT")}>
                                <Bus className="h-4 w-4 mr-2" /> Public Transport
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>

                        {mapAgentInfo.agent ? (
                          <div className="space-y-3">
                            {/* Agent Header */}
                            <div className="flex items-start gap-3">
                              <Avatar className="h-9 w-9 bg-primary/10">
                                <AvatarFallback className="bg-transparent text-primary font-semibold tracking-wide">
                                  FA
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex flex-col gap-0.5">
                                <div className="text-sm font-semibold text-foreground">
                                  {mapAgentInfo.agent.name}
                                </div>
                                {mapAgentInfo.agent.status && (
                                  <div className="text-xs text-muted-foreground">
                                    Status: <span className="capitalize">{mapAgentInfo.agent.status}</span>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Loading State */}
                            {mapAgentInfo.loading && (
                              <div className="text-xs text-muted-foreground animate-pulse">
                                Calculating route...
                              </div>
                            )}

                            {/* Error State */}
                            {mapAgentInfo.error && (
                              <div className="text-xs text-red-500 bg-red-50 dark:bg-red-900/20 px-2 py-1 rounded">
                                {mapAgentInfo.error}
                              </div>
                            )}

                            {/* Route Details – Single Row */}
                            {mapAgentInfo.eta && !mapAgentInfo.loading && (
                              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">

                                {/* Travel Time */}
                                <div className="flex items-center gap-1.5">
                                  <span className="text-muted-foreground">
                                    Travel Time:
                                  </span>
                                  <span className="font-medium text-foreground">
                                    {mapAgentInfo.eta}
                                  </span>
                                </div>

                                {/* Distance */}
                                {mapAgentInfo.distance && (
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-muted-foreground">
                                      Distance:
                                    </span>
                                    <span className="font-medium text-foreground">
                                      {mapAgentInfo.distance}
                                    </span>
                                  </div>
                                )}

                                {/* Arrives By + Transit Fare (same row) */}
                                {mapAgentInfo.estimatedArrivalTime && (
                                  <div className="flex items-center gap-x-3 text-xs">
                                    {/* Arrives by */}
                                    <span className="text-muted-foreground">
                                      Arrives by:
                                    </span>

                                    <span className="font-medium text-foreground">
                                      {mapAgentInfo.estimatedArrivalTime}
                                    </span>

                                    {/* Transit Fare (only for public transport) */}
                                    {travelMode === "TRANSIT" && mapAgentInfo.transitFare && (
                                      <>
                                        <span className="text-muted-foreground">
                                          Transit Fare:
                                        </span>

                                        <span className="font-medium text-foreground">
                                          {mapAgentInfo.transitCurrency === "INR" ? "₹" : mapAgentInfo.transitCurrency}
                                          {mapAgentInfo.transitFare}
                                        </span>
                                      </>
                                    )}
                                  </div>
                                )}



                                {/* Route Summary */}
                                {mapAgentInfo.summary && (
                                  <div className="flex items-center gap-1.5 min-w-0">
                                    <span className="text-muted-foreground">
                                      Via:
                                    </span>
                                    <span className="font-medium text-foreground truncate max-w-[180px]">
                                      {mapAgentInfo.summary}
                                    </span>
                                  </div>
                                )}
                              </div>
                            )}


                            {/* Traffic Warning */}
                            {mapAgentInfo.hasTraffic && (
                              <div className="text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-2 py-1 rounded flex items-center gap-1">
                                <span>⚠️</span> Traffic detected on route
                              </div>
                            )}

                            {/* Alternative Routes */}
                            {mapAgentInfo.allRoutes && mapAgentInfo.allRoutes.length > 1 && (
                              <div className="space-y-1">
                                <span className="text-xs font-medium text-muted-foreground">
                                  Alternative Routes ({mapAgentInfo.allRoutes.length})
                                </span>

                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="w-full justify-between text-xs"
                                    >
                                      <span className="truncate">
                                        {mapAgentInfo.allRoutes[mapAgentInfo.selectedRouteIndex ?? 0]
                                          ?.summary || "Select route"}
                                      </span>
                                      <ChevronDown className="h-3 w-3 ml-2 text-muted-foreground" />
                                    </Button>
                                  </DropdownMenuTrigger>

                                  <DropdownMenuContent className="w-[320px]">
                                    {mapAgentInfo.allRoutes.map((route, idx) => (
                                      <DropdownMenuItem
                                        key={idx}
                                        onClick={() =>
                                          setMapAgentInfo(prev => ({
                                            ...prev,
                                            selectedRouteIndex: idx,
                                          }))
                                        }
                                        className={`flex flex-col items-start gap-0.5 cursor-pointer ${mapAgentInfo.selectedRouteIndex === idx
                                          ? "bg-muted"
                                          : ""
                                          }`}
                                      >
                                        {/* Route Summary */}
                                        <div className="flex w-full justify-between items-center">
                                          <span className="text-sm font-medium truncate max-w-[180px]">
                                            {route.summary || `Route ${idx + 1}`}
                                          </span>

                                          {mapAgentInfo.selectedRouteIndex === idx && (
                                            <span className="text-xs text-primary font-medium">
                                              Selected
                                            </span>
                                          )}
                                        </div>

                                        {/* Meta info */}
                                        <div className="flex gap-2 text-xs text-muted-foreground">
                                          <span>{route.eta}</span>
                                          <span>•</span>
                                          <span>{route.distance}</span>

                                          {route.fare && (
                                            <>
                                              <span>•</span>
                                              <span className="text-emerald-600 dark:text-emerald-400">
                                                {route.currency === "INR" ? "₹" : route.currency}
                                                {route.fare}
                                              </span>
                                            </>
                                          )}
                                        </div>
                                      </DropdownMenuItem>
                                    ))}
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="text-xs text-muted-foreground text-center py-4">
                            Click on a field agent marker on the map to view route details
                          </div>
                        )}
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  {/* <AccordionItem value="top-rated-agents">
                    <AccordionTrigger>
                      Top Rated Agents
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="text-sm text-muted-foreground">
                        Suggested agents based on rating
                      </div>
                    </AccordionContent>
                  </AccordionItem> */}
                </Accordion>
              </div>
            </Card>
          </aside>
        </div>
      </main>
    </div>
  );
}
