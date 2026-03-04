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
} from "../types/reports";

// =========================================================================
// FIELD AGENTS VISIT SUMMARY
// =========================================================================

/**
 * Fetch field agents visit summary report (paginated)
 * POST /api/admin/agent/report/?page={page}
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
 * POST /api/admin/groups/report/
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
 * GET /api/admin/all_fr_list/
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
 * POST /api/admin/agent_at_glance_report/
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
 * GET /api/admin/group_list/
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
 * POST /api/admin/group_at_glance_report/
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
 * POST /api/admin/ticket_ageing_report/?page={page}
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
