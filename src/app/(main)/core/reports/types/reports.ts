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