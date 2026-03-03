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