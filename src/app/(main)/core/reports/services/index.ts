import { fetchApi } from "@/lib/api-utils";
import type { AgentReportResponse, AgentReportPayload, GroupReportResponse, GroupReportPayload } from "../types/reports";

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
