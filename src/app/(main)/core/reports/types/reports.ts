/**
 * Report-related type definitions.
 */

export interface ReportFilterState {
  dateFrom?: string;
  dateTo?: string;
  agentId?: number;
  groupId?: number;
}

// =========================================================================
// FIELD AGENTS VISIT SUMMARY
// =========================================================================

export interface AgentReportRow {
  email: string;
  first_name: string;
  last_name: string;
  source: string;
  full_name: string;
  avg_response_time: number;
  total_response_time: number;
  open_visits: number;
  closed_visits: number;
  resolved_visits: number;
  avg_resolution_time: number;
  total_resolution_time: number;
  total_travel_time: number;
  total_time: number;
  total_visits: number;
}

/** Table row — AgentReportRow extended with serial number */
export interface AgentReportTableRow extends AgentReportRow {
  srNo: number;
}

export interface AgentReportDataPage {
  count: number;
  current_page: number;
  total_page: number;
  page_size: number;
  results: AgentReportRow[];
}

export interface AgentReportResponse {
  status: boolean;
  data: AgentReportDataPage[];
  error: Record<string, any>;
}

export interface AgentReportPayload {
  from_dt: string;
  to_dt: string;
}
// =========================================================================
// GROUP VISIT SUMMARY (NON-PAGINATED)
// =========================================================================

export interface GroupReportRow {
  group_name: string;
  source: string;
  open_visits: number;
  closed_visits: number;
  resolved_visits: number;
  avg_response_time: number;
  total_response_time: number;
  avg_resolution_time: number;
  total_resolution_time: number;
  total_travel_time: number;
  total_time: number;
}

/** Table row — GroupReportRow extended with serial number */
export interface GroupReportTableRow extends GroupReportRow {
  srNo: number;
}

export interface GroupReportResponse {
  status: boolean;
  data: GroupReportRow[];
  error: Record<string, any>;
}

export interface GroupReportPayload {
  from_dt: string;
  to_dt: string;
}

// =========================================================================
// FIELD AGENT AT GLANCE
// =========================================================================

export interface FieldAgent {
  id: number;
  full_name: string;
  email: string;
  first_name: string;
  last_name: string;
  location_name: string;
  fw_time_zone: string;
  source: string;
  is_active: boolean;
  [key: string]: any;
}

export interface FieldAgentListResponse {
  status: boolean;
  data: FieldAgent[][];
  error: Record<string, any>;
}

export interface AgentAtGlanceRow {
  id: number;
  full_name: string;
  email: string;
  source: string;
  total_visits: number;
  open_visits: number;
  closed_visits: number;
  resolved_visits: number;
  total_accepted_visits: number;
  critical_priority_visits: number;
  high_priority_visits: number;
  medium_priority_visits: number;
  low_priority_visits: number;
  min_response_time: number;
  avg_response_time: number;
  max_response_time: number;
  total_response_time: number;
  min_resolution_time: number;
  avg_resolution_time: number;
  max_resolution_time: number;
  total_resolution_time: number;
  total_travel_time: number;
  total_time: number;
  total_rfc_time: number;
  total_rfc_resolution_time: number;
  max_rfc_resolution_time: number;
  min_rfc_resolution_time: number;
}

export interface AgentAtGlanceResponse {
  status: boolean;
  data: AgentAtGlanceRow[];
  error: Record<string, any>;
}

export interface AgentAtGlancePayload {
  id: number;
  from_dt: string;
  to_dt: string;
}

// =========================================================================
// GROUP AT GLANCE
// =========================================================================

export interface Group {
  id: number;
  name: string;
  group_id: string;
  description?: string;
  source: string;
  colour?: string;
  is_system_generated: boolean;
  read_only: boolean;
}

export interface GroupListResponse {
  status: boolean;
  data: Group[][];
  error: Record<string, any>;
}

export interface GroupAtGlanceRow {
  total_visits: number;
  open_visits: number;
  total_accepted_visits: number;
  closed_visits: number;
  resolved_visits: number;
  critical_priority_visits: number;
  low_priority_visits: number;
  high_priority_visits: number;
  medium_priority_visits: number;
  total_resolution_time: number;
  total_rfc_resolution_time: number;
  total_response_time: number;
  total_travel_time: number;
  total_time: number;
  total_rfc_time: number;
  max_resolution_time: number;
  min_resolution_time: number;
  max_rfc_resolution_time: number;
  min_rfc_resolution_time: number;
  max_response_time: number;
  min_response_time: number;
  group_id: number;
  group_name: string;
  source: string;
  avg_resolution_time: number;
  avg_response_time: number;
}

export interface GroupAtGlanceResponse {
  status: boolean;
  data: GroupAtGlanceRow[];
  error: Record<string, any>;
}

export interface GroupAtGlancePayload {
  id: number;
  from_dt: string;
  to_dt: string;
}

// =========================================================================
// VISIT AGEING REPORT
// =========================================================================

export interface VisitAgeingGroupId {
  id: number;
  name: string;
  group_id: string;
  description?: string;
  fw_business_hours_id: string | null;
  fw_updated_at: string;
  source: string;
  is_system_generated: boolean;
  is_deleted: boolean;
  colour: string | null;
  read_only: boolean;
  permissions: any[];
}

export interface VisitAgeingReportRow {
  ticket_age: string;
  id: number;
  name: string;
  visit_type: string;
  visit_priority: string;
  status: string;
  expected_start_time: string;
  child_ticket_id: number | null;
  expected_end_time: string;
  scheduled_date: string | null;
  assigned_user: string | null;
  group_id: VisitAgeingGroupId | null;
  end_work_time: string | null;
  start_work_time: string | null;
  accepted_at: string | null;
  created_at: string;
  accept_reject_flag: number;
  start_travel_time: string | null;
  end_travel_time: string | null;
  closed_at: string | null;
  resolved_at: string | null;
}

/** Table row — VisitAgeingReportRow extended with serial number */
export interface VisitAgeingReportTableRow extends VisitAgeingReportRow {
  srNo: number;
}

export interface VisitAgeingReportDataPage {
  next: string | null;
  previous: string | null;
  count: number;
  total_pages: number;
  results: VisitAgeingReportRow[];
}

export interface VisitAgeingReportResponse {
  status: boolean;
  data: VisitAgeingReportDataPage[];
  error: Record<string, any>;
}

export interface VisitAgeingReportPayload {
  from_dt: string;
  to_dt: string;
}

// =========================================================================
// FIELD SERVICE RESOLUTION REPORT
// =========================================================================

/** Agent item from /api/ticket/list/filter/data/ → fr_list */
export interface FilterDataAgent {
  id: number;
  agent_id: number;
  full_name: string;
  email: string;
  agent_type: string;
  profile_picture: string;
  is_active: boolean;
  additional_role: string | null;
  assendents: string | null;
  manager_id: number | null;
  manager_name: string | null;
  eula_signed_version: string | null;
  eula_latest_version: string | null;
  is_eula_signed: boolean;
  location_service_active: boolean;
}

/** Status item from /api/ticket/list/filter/data/ → status_list */
export interface StatusItem {
  name: string;
}

/** Combined filter data response from /api/ticket/list/filter/data/ */
export interface FilterDataResponseData {
  fr_list: FilterDataAgent[];
  status_list: StatusItem[];
  visit_status_list: StatusItem[];
  company_list_data: any[];
}

export interface FilterDataResponse {
  status: boolean;
  data: FilterDataResponseData[];
  error: Record<string, any>;
}

/** Requestor item from /api/requestor/dropdown/list/ */
export interface RequestorItem {
  id: number;
  full_name: string | null;
}

export interface RequestorListResponse {
  status: boolean;
  data: RequestorItem[];
  error: Record<string, any>;
}

/** Bulk download list payload (POST /api/tickets/bulk_download_list/) */
export interface BulkDownloadPayload {
  fr_id: string;
  from_date: string;
  to_date: string;
  req_id: string | number;
  search_text: string;
  status: string;
  timezone: string;
}

/** Single row in bulk download list results */
export interface BulkDownloadRow {
  id: number;
  fw_ticket_id: string | null;
  name: string;
  ticket_status: string;
  reported_date: string;
  source: string;
  full_name: string;
  total_work_order_count: number;
  closed_work_order_count: number;
  checklist_count: number;
  csr_form_count: number;
}

/** Table row — BulkDownloadRow extended with serial number */
export interface BulkDownloadTableRow extends BulkDownloadRow {
  srNo: number;
}

export interface BulkDownloadDataPage {
  next: string | null;
  previous: string | null;
  count: number;
  total_pages: number;
  results: BulkDownloadRow[];
}

export interface BulkDownloadResponse {
  status: boolean;
  data: BulkDownloadDataPage[];
  error: Record<string, any>;
}

/** Export zip payload (POST /api/service_catalog/tickets/export/zip/) */
export interface ExportZipPayload {
  ticket_ids: number[];
  combination: number;
}

export interface ExportZipResultItem {
  ref_id: number;
  msg: string;
}

export interface ExportZipResponse {
  status: boolean;
  data: ExportZipResultItem[];
  error: Record<string, any>;
}

/** Download history item from /api/downloads/history/ */
export interface DownloadHistoryItem {
  ref_id: number;
  user_name: string;
  combinations: string[];
  no_of_tickets: number;
  status: "SUCCESS" | "FAILED" | "IN PROGRESS";
  created_at: string;
  attachment_key: string;
}

export interface DownloadHistoryDataPage {
  next: string | null;
  previous: string | null;
  count: number;
  total_pages: number;
  results: {
    status: boolean;
    data: DownloadHistoryItem[];
    error: Record<string, any>;
  };
}

export interface DownloadHistoryResponse extends DownloadHistoryDataPage {}