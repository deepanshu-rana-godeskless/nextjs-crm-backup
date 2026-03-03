import { fetchApi } from "@/lib/api-utils";
import type { AgentReportResponse, AgentReportPayload } from "../types/reports";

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
