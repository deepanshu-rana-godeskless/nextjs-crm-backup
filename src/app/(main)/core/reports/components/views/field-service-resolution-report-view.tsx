"use client";

import * as React from "react";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { DateRange } from "react-day-picker";
import { getPreferenceCookie } from "@/lib/preference-cookies";
import {
  getTicketFilterData,
  getRequestorDropdownList,
  getBulkDownloadList,
} from "@/app/(main)/core/reports/services";
import type {
  FilterDataAgent,
  StatusItem,
  RequestorItem,
  BulkDownloadRow,
  BulkDownloadPayload,
  BulkDownloadTableRow,
} from "@/app/(main)/core/reports/types/reports";
import { FieldServiceResolutionHeader } from "../helpers/field-service-resolution/field-service-resolution-header";
import { FieldServiceResolutionDataTable } from "../helpers/field-service-resolution/field-service-resolution-data-table";
import { ExportDialog } from "../helpers/field-service-resolution/export-dialog";
import { DownloadHistoryDrawer } from "../helpers/field-service-resolution/download-history-drawer";

function getTimezoneFromCookie(): string {
  try {
    const raw = getPreferenceCookie("selectedTz");
    if (raw) {
      const parsed = JSON.parse(raw);
      return parsed?.code || "Asia/Kolkata";
    }
  } catch {
    // fallback
  }
  return "Asia/Kolkata";
}

export default function FieldServiceResolutionReportView() {
  // ── Filter dropdown data ──────────────────────────────────────────────────
  const [agents, setAgents] = useState<FilterDataAgent[]>([]);
  const [statuses, setStatuses] = useState<StatusItem[]>([]);
  const [requestors, setRequestors] = useState<RequestorItem[]>([]);

  // ── Filter state ──────────────────────────────────────────────────────────
  const [searchText, setSearchText] = useState("");
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const [selectedRequestorId, setSelectedRequestorId] = useState<string | null>(null);

  // ── Table data ────────────────────────────────────────────────────────────
  const [reportData, setReportData] = useState<BulkDownloadRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // ── Selection (persists across pages) ─────────────────────────────────────
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

  // ── Dialog / Drawer state ─────────────────────────────────────────────────
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [historyDrawerOpen, setHistoryDrawerOpen] = useState(false);

  const timezone = useMemo(() => getTimezoneFromCookie(), []);

  // ── Build payload ─────────────────────────────────────────────────────────
  const buildPayload = useCallback(
    (overrides?: Partial<BulkDownloadPayload>): BulkDownloadPayload => ({
      search_text: searchText,
      from_date: fromDate,
      to_date: toDate,
      fr_id: selectedAgentId ?? "",
      status: selectedStatus ?? "",
      req_id: selectedRequestorId ?? "",
      timezone,
      ...overrides,
    }),
    [searchText, fromDate, toDate, selectedAgentId, selectedStatus, selectedRequestorId, timezone]
  );

  const emptyPayload: BulkDownloadPayload = useMemo(
    () => ({
      search_text: "",
      from_date: "",
      to_date: "",
      fr_id: "",
      status: "",
      req_id: "",
      timezone,
    }),
    [timezone]
  );

  // ── Fetch table data ─────────────────────────────────────────────────────
  const fetchReport = useCallback(
    async (page: number, payload?: BulkDownloadPayload) => {
      setLoading(true);
      try {
        const token = localStorage.getItem("token") ?? "";
        const body = payload ?? emptyPayload;
        const res = await getBulkDownloadList(token, body, page);
        if (res.status && res.data?.[0]) {
          const page0 = res.data[0];
          setReportData(page0.results ?? []);
          setTotalCount(page0.count ?? 0);
          setTotalPages(page0.total_pages ?? 1);
          setCurrentPage(page);
        } else {
          setReportData([]);
          setTotalCount(0);
          setTotalPages(1);
        }
      } catch {
        setReportData([]);
      } finally {
        setLoading(false);
      }
    },
    [emptyPayload]
  );

  // ── Fetch filter dropdown data on mount ───────────────────────────────────
  useEffect(() => {
    const token = localStorage.getItem("token") ?? "";
    // Fetch agents + statuses
    getTicketFilterData(token).then((res) => {
      if (res.status && res.data?.[0]) {
        setAgents(res.data[0].fr_list ?? []);
        setStatuses(res.data[0].status_list ?? []);
      }
    });
    // Fetch requestors
    getRequestorDropdownList(token).then((res) => {
      if (res.status && res.data) {
        setRequestors(res.data);
      }
    });
    // Initial table fetch
    fetchReport(1);
  }, [fetchReport]);

  // ── Handlers ──────────────────────────────────────────────────────────────
  const handleDateChange = (from: string, to: string) => {
    setFromDate(from);
    setToDate(to);
    setDateRange({ from: new Date(from), to: new Date(to) });
  };

  const handleSearch = () => {
    setCurrentPage(1);
    fetchReport(1, buildPayload());
  };

  const handleReset = () => {
    setSearchText("");
    setFromDate("");
    setToDate("");
    setDateRange(undefined);
    setSelectedAgentId(null);
    setSelectedStatus(null);
    setSelectedRequestorId(null);
    setSelectedIds(new Set());
    setCurrentPage(1);
    fetchReport(1, emptyPayload);
  };

  const handlePageChange = (page: number) => {
    fetchReport(page, buildPayload());
  };

  // ── Row selection (persists across pages) ─────────────────────────────────
  const handleToggleRow = useCallback((id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleToggleAll = useCallback(
    (rows: BulkDownloadTableRow[], checked: boolean) => {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        for (const row of rows) {
          // Only toggle selectable rows
          if (row.csr_form_count === 0 && row.checklist_count === 0) continue;
          if (checked) {
            next.add(row.id);
          } else {
            next.delete(row.id);
          }
        }
        return next;
      });
    },
    []
  );

  const handleExport = () => {
    if (selectedIds.size > 0) setExportDialogOpen(true);
  };

  return (
    <div className="flex flex-col gap-6">
      <FieldServiceResolutionHeader
        agents={agents}
        statuses={statuses}
        requestors={requestors}
        searchText={searchText}
        onSearchTextChange={setSearchText}
        dateRange={dateRange}
        onDateRangeChange={handleDateChange}
        selectedAgentId={selectedAgentId}
        onAgentChange={setSelectedAgentId}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
        selectedRequestorId={selectedRequestorId}
        onRequestorChange={setSelectedRequestorId}
        onSearch={handleSearch}
        onReset={handleReset}
        onDownloadHistory={() => setHistoryDrawerOpen(true)}
        onExport={handleExport}
        selectedCount={selectedIds.size}
      />

      <FieldServiceResolutionDataTable
        data={reportData}
        currentPage={currentPage}
        totalPages={totalPages}
        totalCount={totalCount}
        loading={loading}
        selectedIds={selectedIds}
        onToggleRow={handleToggleRow}
        onToggleAll={handleToggleAll}
        onPageChange={handlePageChange}
      />

      <ExportDialog
        open={exportDialogOpen}
        onOpenChange={setExportDialogOpen}
        selectedTicketIds={Array.from(selectedIds)}
      />

      <DownloadHistoryDrawer
        open={historyDrawerOpen}
        onOpenChange={setHistoryDrawerOpen}
      />
    </div>
  );
}
