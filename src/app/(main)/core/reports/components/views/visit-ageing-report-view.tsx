"use client";

import * as React from "react";
import { format, subDays } from "date-fns";
import { toast } from "sonner";
import { VisitAgeingReportHeader } from "../helpers/visit-ageing-report/visit-ageing-report-header";
import { VisitAgeingReportSummaryStatsCards } from "../helpers/visit-ageing-report/visit-ageing-report-summary-stats-cards";
import { VisitAgeingReportDataTable } from "../helpers/visit-ageing-report/visit-ageing-report-data-table";
import { getVisitAgeingReport } from "@/app/(main)/core/reports/services/index";
import type { VisitAgeingReportRow } from "@/app/(main)/core/reports/types/reports";

// ============================================================================
// MAIN VIEW
// ============================================================================

export default function VisitAgeingReportView() {
  // ── Date range (default: last 7 days) ─────────────────────────────────
  const [fromDt, setFromDt] = React.useState<string>(
    format(subDays(new Date(), 7), "yyyy-MM-dd")
  );
  const [toDt, setToDt] = React.useState<string>(
    format(new Date(), "yyyy-MM-dd")
  );

  // ── Table / stats data (current page results) ─────────────────────────
  const [reportData, setReportData] = React.useState<VisitAgeingReportRow[]>(
    []
  );
  const [loading, setLoading] = React.useState(true);

  // ── Pagination ────────────────────────────────────────────────────────
  const [currentPage, setCurrentPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [totalCount, setTotalCount] = React.useState(0);
  const [pageSize] = React.useState(10);

  // ── Fetch one page ────────────────────────────────────────────────────
  const fetchReport = React.useCallback(
    async (page: number) => {
      setLoading(true);
      try {
        const token = localStorage.getItem("token") ?? "";
        const res = await getVisitAgeingReport(
          token,
          { from_dt: fromDt, to_dt: toDt },
          page
        );
        if (res.status && res.data?.[0]) {
          const pageData = res.data[0];
          setReportData(pageData.results ?? []);
          setTotalCount(pageData.count ?? 0);
          setTotalPages(pageData.total_pages ?? 1);
          setCurrentPage(page);
        } else {
          setReportData([]);
          setTotalCount(0);
          setTotalPages(1);
        }
      } catch {
        toast.error("Failed to load visit ageing report. Please try again.");
        setReportData([]);
      } finally {
        setLoading(false);
      }
    },
    [fromDt, toDt]
  );

  // Fetch on mount and whenever the date range changes (reset to page 1)
  React.useEffect(() => {
    fetchReport(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fromDt, toDt]);

  // ── Handlers ──────────────────────────────────────────────────────────
  const handleDateChange = React.useCallback((from: string, to: string) => {
    setFromDt(from);
    setToDt(to);
    setCurrentPage(1);
  }, []);

  const handlePageChange = React.useCallback(
    (page: number) => {
      fetchReport(page);
    },
    [fetchReport]
  );

  // ── Render ────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col gap-5">
      {/* Header: icon + title + date picker */}
      <VisitAgeingReportHeader onDateChange={handleDateChange} />

      {/* Summary stats — computed from current page results */}
      <VisitAgeingReportSummaryStatsCards
        results={reportData}
        loading={loading}
      />

      {/* Data Table */}
      <VisitAgeingReportDataTable
        data={reportData}
        currentPage={currentPage}
        totalPages={totalPages}
        totalCount={totalCount}
        pageSize={pageSize}
        loading={loading}
        onPageChange={handlePageChange}
      />
    </div>
  );
}

