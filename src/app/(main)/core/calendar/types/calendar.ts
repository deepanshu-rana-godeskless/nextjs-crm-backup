/**
 * Calendar Page Types
 * Type definitions for all calendar API responses and data structures
 */

// ============ FR/list API Types ============

export interface FRVisitGroup {
  id: number;
  name: string;
  group_id: string;
  description: string;
  source: string;
  is_system_generated: boolean;
  is_deleted: boolean;
  colour: string | null;
  read_only: boolean;
}

export interface FRVisitAddress {
  id: number;
  street1: string;
  street2: string | null;
  city: string;
  state: string;
  pincode: string | null;
  country: string;
  latitude: string;
  longitude: string;
  is_primary: boolean;
  location_name: string;
}

export interface FRVisit {
  id: number;
  fr_name: string;
  is_active: boolean;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  scheduled_date?: string;
  scheduled_slot: number;
  status: number;
  description: string;
  assigned_user: number;
  ticket: number;
  priority: string;
  site_name: string;
  site_address: string;
  expected_start_time: string;
  expected_end_time: string;
  accept_reject: number;
  accept_reject_flag: number;
  visit_type: string;
  parent_subject: string;
  expected_start_time_converted: string;
  expected_end_time_converted: string;
  group: FRVisitGroup | string;
  parent_case_address: FRVisitAddress;
  instance_url: string;
  customer_name: string;
  company_name: string;
  fr_status: string;
  sub_status: number;
}

export interface FRAgent {
  calender_sync: boolean;
  visits: FRVisit[];
  agent_id: number;
  is_admin: boolean;
  is_supervisor: boolean;
  user_id: number;
  is_active: boolean;
  created_by?: number;
  created_at: string;
  total_resolved_issues: number;
  total_open_issue: number;
  field_rep_name: string;
  location_service_active: boolean;
  base_latitude?: number;
  base_longitude?: number;
  current_latitude?: number;
  current_longitude?: number;
  status: string;
  rating: number;
  skills?: { id: number; name: string; proficiency: string }[];
  group_colour?: string;
  read_only: boolean;
}

export interface FRListResponseData {
  count: number | null;
  current_page: number;
  total_page: number | null;
  page_size: number | null;
  results: FRAgent[];
  autoschedule_data: any;
  rejected_visit_data: any;
}

export interface FRListResponse {
  status: boolean;
  data: FRListResponseData[];
  error: Record<string, any>;
}

// ============ Tickets/Visits Data API Types ============

export interface OverviewCounts {
  upcoming_visits: number;
  unassigned_tickets: number;
  overdue_tickets: number;
  high_priority_tickets: number;
}

export interface UpcomingVisit {
  ticket_id: number;
  created_at: string;
  address: string;
  status: number;
  customer_id: number;
  customer_name: string;
  customer_email: string;
  priority: string;
}

export interface UnassignedTicket {
  location_name: string;
  street1: string;
  street2: string | null;
  city: string;
  state: string;
  country: string;
  pincode: string | null;
  ticket_id: number;
  customer_id: number;
  customer_name: string;
  customer_email: string;
  created_at: string;
  priority: string;
  status: string;
}

export interface OverdueVisit {
  ticket_id: number;
  address: string;
  scheduled_date: string;
  id: number;
  status: number;
  customer_id: number;
  customer_name: string;
  customer_email: string;
  priority: string;
}

export interface TicketsVisitsInnerData {
  counts: OverviewCounts;
  upcoming_visits: UpcomingVisit[];
  unassigned_tickets: UnassignedTicket[];
  overdue_visits: OverdueVisit[];
  high_priority_tickets: any[];
}

export interface TicketsVisitsDataResponse {
  status: boolean;
  data: { status: boolean; data: TicketsVisitsInnerData }[];
  error: Record<string, any>;
}

// ============ Ticket Dropdown API Types ============

export interface GroupData {
  id: number;
  name: string;
  group_id: string;
  description?: string;
  source: string;
  is_system_generated: boolean;
  read_only: boolean;
  colour?: string;
}

export interface TicketDropdownData {
  group_data: GroupData[];
  location_data: any[];
  skill_data: any[];
  skill_sublevel: any[];
  ticket_type_data: any[];
}

export interface TicketDropdownResponse {
  status: boolean;
  data: TicketDropdownData[];
  error: Record<string, any>;
}

// ============ Payload Types ============

export interface FRListPayload {
  start_date: string;
  end_date: string;
  group_name: string | null;
  fr: number[];
  source: string;
  timezone: string;
}

export interface TicketsVisitsDataPayload {
  from_date: string;
  to_date: string;
  time_zone: string;
}

// ============ Schedule Visit Types ============

export interface ScheduleVisitPayload {
  status: string;
  ticket_id: number;
  assigned_agent_id: number;
  expected_start_time: string; // ISO 8601 e.g. "2025-12-29T10:15:00Z"
  expected_end_time: string;
  timezone: string;
  date: string; // YYYY-MM-DD format e.g. "2025-12-29"
}

export interface ScheduleVisitResponse {
  status: boolean;
  data: any;
  error: Record<string, any>;
}

/** State held while a dropped ticket awaits confirmation */
export interface PendingSchedule {
  ticket: UnassignedTicket;
  agentId: number;
  agentName: string;
  startTime: Date;
  endTime: Date;
  revert: () => void; // removes the temp event from the calendar
}

// ============ User Access Permission Types ============

export interface AutoScheduleConfig {
  include_rating: number;
  include_all_if_not_found: boolean;
  schedule_work_order_for_time: number;
  schedule_work_order_after_time: number;
  send_work_order_to_how_many_fr: number;
}

export interface UserAccessPermission {
  is_asset_allowed: boolean;
  is_user_allowed: boolean;
  is_requestor_allowed: boolean;
  is_ticket_allowed: boolean;
  is_roles_allowed: boolean;
  is_groups_allowed: boolean;
  is_dispatcher_allowed: boolean;
  is_skill_show: boolean;
  is_ticket_type_show: boolean;
  is_customer_trail_expired: boolean;
  parts_activity: boolean;
  preferred_time_limit: number;
  godeskless_tracking: boolean;
  godeskless_calendar: boolean;
  nearassetchecked: boolean;
  recurringvisitenabled: boolean;
  recurring_visit_days: number;
  customer_sms_chat: boolean;
  customer_whatsapp_chat: boolean;
  whatsapp_from_number: string;
  sms_from_number: string;
  cust_using_snaphelp_app: boolean;
  is_cutomer_chat_enabled: boolean;
  show_location_fields: boolean;
  max_visit_interval_limit: number;
  show_schedule_visit: boolean;
  snaphelp_onepage_webapp: boolean;
  auto_schedule: AutoScheduleConfig;
  service_catalog_manual_flow: boolean;
  fr_base_location: boolean;
  is_dedicated_field_agent: boolean;
  visit_time_interval: number; // in minutes
  inventory_third_party_sync: boolean;
  rating_limit: number;
  requesters_sync: boolean;
}

export interface UserAccessPermissionResponse {
  status: boolean;
  data: UserAccessPermission[];
  error: Record<string, any>;
}

// ============ Calendar View Types ============

export type CalendarViewMode = "day" | "3days" | "week" | "month";
