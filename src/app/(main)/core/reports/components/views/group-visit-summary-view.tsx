"use client";

import * as React from "react";
import { format, subDays } from "date-fns";
import { toast } from "sonner";
import { GroupVisitSummaryHeader } from "../helpers/group-visit-summary/group-visit-summary-header";
import { GroupVisitSummaryDataTable } from "../helpers/group-visit-summary/group-visit-summary-data-table";
import { getGroupVisitSummary } from "@/app/(main)/core/reports/services/index";
import { parseCookieJSON } from "@/app/(main)/core/reports/lib/group-visit-summary-utils";
import type { GroupReportRow } from "@/app/(main)/core/reports/types/reports";

// ============================================================================
// MAIN VIEW
// ============================================================================

export default function GroupVisitSummaryView() {
  // ── Date range (default: last 7 days) ─────────────────────────────────
  const [fromDt, setFromDt] = React.useState<string>(
    format(subDays(new Date(), 7), "yyyy-MM-dd")
  );
  const [toDt, setToDt] = React.useState<string>(
    format(new Date(), "yyyy-MM-dd")
  );

  // ── Table data (all data from API) ────────────────────────────────────
  const [allReportData, setAllReportData] = React.useState<GroupReportRow[]>([]);
  const [loading, setLoading] = React.useState(true);

  // ── Client-side pagination ────────────────────────────────────────────
  const [currentPage, setCurrentPage] = React.useState(1);
  const pageSize = 10;
  
  // ── Source column visibility ──────────────────────────────────────────
  const [showSource, setShowSource] = React.useState(false);

  // ── Read crm_type from cookie on mount ────────────────────────────────
  React.useEffect(() => {
    const clientInfo = parseCookieJSON("clientInfo", {} as any);
    const crmType = (clientInfo as any)?.crm_type;
    setShowSource(crmType !== "GoDeskless");
  }, []);

  // ── Calculate pagination from all data ───────────────────────────────
  const paginationData = React.useMemo(() => {
    const totalCount = allReportData.length;
    const totalPages = Math.ceil(totalCount / pageSize) || 1;
    const startIdx = (currentPage - 1) * pageSize;
    const endIdx = startIdx + pageSize;
    const pageData = allReportData.slice(startIdx, endIdx);

    return {
      pageData,
      totalCount,
      totalPages,
      currentPage: Math.min(currentPage, totalPages),
    };
  }, [allReportData, currentPage, pageSize]);

  // ── Fetch data (non-paginated from API) ───────────────────────────────
  const fetchReport = React.useCallback(async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token") ?? "";
      const res = await getGroupVisitSummary(
        token,
        { from_dt: fromDt, to_dt: toDt }
      );
      if (res.status && res.data) {
        setAllReportData(res.data);
      } else {
        setAllReportData([]);
      }
    } catch (err) {
      toast.error("Failed to load report data. Please try again.");
      setAllReportData([]);
    } finally {
      setLoading(false);
    }
  }, [fromDt, toDt]);

  // Refetch when date range changes
  React.useEffect(() => {
    fetchReport();
    setCurrentPage(1); // Reset to first page on date change
  }, [fetchReport]);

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
      <GroupVisitSummaryHeader
        data={allReportData}
        onDateChange={handleDateChange}
      />

      {/* Data Table */}
      <GroupVisitSummaryDataTable
        data={paginationData.pageData}
        currentPage={paginationData.currentPage}
        totalPages={paginationData.totalPages}
        totalCount={paginationData.totalCount}
        pageSize={pageSize}
        loading={loading}
        showSource={showSource}
        onPageChange={handlePageChange}
      />
    </div>
  );
}
