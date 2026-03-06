import { fetchApi } from "@/lib/api-utils";
import type { 
  AgentReportResponse, 
  AgentReportPayload, 
  GroupReportResponse, 
  GroupReportPayload,
  FieldAgentListResponse,
  AgentAtGlanceResponse,
  AgentAtGlancePayload,
  GroupListResponse,
  GroupAtGlanceResponse,
  GroupAtGlancePayload,
  VisitAgeingReportResponse,
  VisitAgeingReportPayload,
  FilterDataResponse,
  RequestorListResponse,
  BulkDownloadResponse,
  BulkDownloadPayload,
  ExportZipResponse,
  ExportZipPayload,
  DownloadHistoryResponse,
} from "../types/reports";

// =========================================================================
// FIELD AGENTS VISIT SUMMARY
// =========================================================================

/**
 * Fetch field agents visit summary report (paginated)
 */
export async function getAgentVisitSummary(
  token: string,
  payload: AgentReportPayload,
  page: number = 1,
  cookies?: string
): Promise<AgentReportResponse> {
  return fetchApi({
    endpoint: `/api/admin/agent/report/?page=${page}`,
    method: "POST",
    body: payload,
    token,
    cookies,
  });
}

// =========================================================================
// GROUP VISIT SUMMARY (NON-PAGINATED)
// =========================================================================

/**
 * Fetch group visit summary report (non-paginated)
 */
export async function getGroupVisitSummary(
  token: string,
  payload: GroupReportPayload,
  cookies?: string
): Promise<GroupReportResponse> {
  return fetchApi({
    endpoint: "/api/admin/groups/report/",
    method: "POST",
    body: payload,
    token,
    cookies,
  });
}

// =========================================================================
// FIELD AGENT AT GLANCE
// =========================================================================

/**
 * Fetch list of all field agents
 */
export async function getFieldAgentsList(
  token: string,
  cookies?: string
): Promise<FieldAgentListResponse> {
  return fetchApi({
    endpoint: "/api/admin/all_fr_list/",
    method: "GET",
    token,
    cookies,
  });
}

/**
 * Fetch field agent at glance report (single agent metrics)
 */
export async function getAgentAtGlanceReport(
  token: string,
  payload: AgentAtGlancePayload,
  cookies?: string
): Promise<AgentAtGlanceResponse> {
  return fetchApi({
    endpoint: "/api/admin/agent_at_glance_report/",
    method: "POST",
    body: payload,
    token,
    cookies,
  });
}

// =========================================================================
// GROUP AT GLANCE
// =========================================================================

/**
 * Fetch list of all groups
 */
export async function getGroupsList(
  token: string,
  cookies?: string
): Promise<GroupListResponse> {
  return fetchApi({
    endpoint: "/api/admin/group_list/",
    method: "GET",
    token,
    cookies,
  });
}

/**
 * Fetch group at glance report (single group metrics)
 */
export async function getGroupAtGlanceReport(
  token: string,
  payload: GroupAtGlancePayload,
  cookies?: string
): Promise<GroupAtGlanceResponse> {
  return fetchApi({
    endpoint: "/api/admin/group_at_glance_report/",
    method: "POST",
    body: payload,
    token,
    cookies,
  });
}

// =========================================================================
// VISIT AGEING REPORT
// =========================================================================

/**
 * Fetch visit ageing report (paginated)
 */
export async function getVisitAgeingReport(
  token: string,
  payload: VisitAgeingReportPayload,
  page: number = 1,
  cookies?: string
): Promise<VisitAgeingReportResponse> {
  return fetchApi({
    endpoint: `/api/admin/ticket_ageing_report/?page=${page}`,
    method: "POST",
    body: payload,
    token,
    cookies,
  });
}

// =========================================================================
// FIELD SERVICE RESOLUTION REPORT
// =========================================================================

/**
 * Fetch ticket filter data (agents + statuses)
 */
export async function getTicketFilterData(
  token: string,
  cookies?: string
): Promise<FilterDataResponse> {
  return fetchApi({
    endpoint: "/api/ticket/list/filter/data/",
    method: "GET",
    token,
    cookies,
  });
}

/**
 * Fetch requestor dropdown list
 */
export async function getRequestorDropdownList(
  token: string,
  cookies?: string
): Promise<RequestorListResponse> {
  return fetchApi({
    endpoint: "/api/requestor/dropdown/list/",
    method: "GET",
    token,
    cookies,
  });
}

/**
 * Fetch bulk download list (paginated)
 */
export async function getBulkDownloadList(
  token: string,
  payload: BulkDownloadPayload,
  page: number = 1,
  cookies?: string
): Promise<BulkDownloadResponse> {
  return fetchApi({
    endpoint: `/api/tickets/bulk_download_list/?page=${page}`,
    method: "POST",
    body: payload,
    token,
    cookies,
  });
}

/**
 * Export selected tickets as zip
 */
export async function exportTicketsZip(
  token: string,
  payload: ExportZipPayload,
  cookies?: string
): Promise<ExportZipResponse> {
  return fetchApi({
    endpoint: "/api/service_catalog/tickets/export/zip/",
    method: "POST",
    body: payload,
    token,
    cookies,
  });
}

/**
 * Fetch download history (paginated)
 */
export async function getDownloadHistory(
  token: string,
  page: number = 1,
  cookies?: string
): Promise<DownloadHistoryResponse> {
  return fetchApi({
    endpoint: `/api/downloads/history/?page=${page}`,
    method: "GET",
    token,
    cookies,
  });
}
