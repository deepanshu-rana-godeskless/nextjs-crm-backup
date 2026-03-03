"use client";

import * as React from "react";
import { format, subDays } from "date-fns";
import { toast } from "sonner";
import { FieldAgentVisitSummaryHeader } from "../helpers/field-agents-visit-summary/field-agent-visit-summary-header";
import { FieldAgentsVisitSummaryDataTable } from "../helpers/field-agents-visit-summary/field-agents-visit-summary-data-table";
import { getAgentVisitSummary } from "@/app/(main)/core/reports/services/index";
import type { AgentReportRow } from "@/app/(main)/core/reports/types/reports";

// ============================================================================
// HELPERS
// ============================================================================

function parseCookieJSON<T>(key: string, defaultValue: T): T {
  if (typeof window === "undefined") return defaultValue;
  try {
    const cookies = document.cookie.split("; ");
    for (const cookie of cookies) {
      const [name, value] = cookie.split("=");
      if (name === key) return JSON.parse(decodeURIComponent(value));
    }
    return defaultValue;
  } catch {
    return defaultValue;
  }
}

// ============================================================================
// MAIN VIEW
// ============================================================================

export default function FieldAgentsVisitSummaryView() {
  // ── Date range (default: last 7 days) ─────────────────────────────────
  const [fromDt, setFromDt] = React.useState<string>(
    format(subDays(new Date(), 7), "yyyy-MM-dd")
  );
  const [toDt, setToDt] = React.useState<string>(
    format(new Date(), "yyyy-MM-dd")
  );

  // ── Table data ────────────────────────────────────────────────────────
  const [reportData, setReportData] = React.useState<AgentReportRow[]>([]);
  const [loading, setLoading] = React.useState(true);

  // ── Pagination ────────────────────────────────────────────────────────
  const [currentPage, setCurrentPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [totalCount, setTotalCount] = React.useState(0);
  const [pageSize, setPageSize] = React.useState(10);

  // ── Source column visibility ──────────────────────────────────────────
  const [showSource, setShowSource] = React.useState(false);

  // ── Read crm_type from cookie on mount ────────────────────────────────
  React.useEffect(() => {
    const clientInfo = parseCookieJSON("clientInfo", {} as any);
    const crmType = (clientInfo as any)?.crm_type;
    setShowSource(crmType !== "GoDeskless");
  }, []);

  // ── Fetch data ────────────────────────────────────────────────────────
  const fetchReport = React.useCallback(
    async (page: number) => {
      setLoading(true);
      try {
        const token = localStorage.getItem("token") ?? "";
        const res = await getAgentVisitSummary(
          token,
          { from_dt: fromDt, to_dt: toDt },
          page
        );
        if (res.status && res.data?.[0]) {
          const page0 = res.data[0];
          setReportData(page0.results ?? []);
          setTotalCount(page0.count ?? 0);
          setTotalPages(page0.total_page ?? 1);
          setPageSize(page0.page_size ?? 10);
          setCurrentPage(page0.current_page ?? page);
        } else {
          setReportData([]);
          setTotalCount(0);
          setTotalPages(1);
        }
      } catch (err) {
        toast.error("Failed to load report data. Please try again.");
        setReportData([]);
      } finally {
        setLoading(false);
      }
    },
    [fromDt, toDt]
  );

  // Refetch when date range or page changes
  React.useEffect(() => {
    fetchReport(currentPage);
  }, [fetchReport, currentPage]);

  // ── Date change handler (resets to page 1) ────────────────────────────
  const handleDateChange = React.useCallback((from: string, to: string) => {
    setFromDt(from);
    setToDt(to);
    setCurrentPage(1);
  }, []);

  // ── Page change handler ───────────────────────────────────────────────
  const handlePageChange = React.useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  // ── Render ────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col gap-6">
      {/* Header: title + date picker + stats cards */}
      <FieldAgentVisitSummaryHeader onDateChange={handleDateChange} />

      {/* Data Table */}
      <FieldAgentsVisitSummaryDataTable
        data={reportData}
        currentPage={currentPage}
        totalPages={totalPages}
        totalCount={totalCount}
        pageSize={pageSize}
        loading={loading}
        showSource={showSource}
        onPageChange={handlePageChange}
      />
    </div>
  );
}
