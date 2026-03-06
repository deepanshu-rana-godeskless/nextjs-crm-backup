"use client";

import { ColumnDef } from "@tanstack/react-table";
import { formatToIST } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import type { BulkDownloadTableRow } from "@/app/(main)/core/reports/types/reports";

export const fieldServiceResolutionColumns = (
  selectedIds: Set<number>,
  onToggleRow: (id: number) => void,
  onToggleAll: (rows: BulkDownloadTableRow[], checked: boolean) => void
): ColumnDef<BulkDownloadTableRow>[] => [
  // ── Checkbox ──────────────────────────────────────────────────────────────
  {
    id: "select",
    header: ({ table }) => {
      const rows = table.getRowModel().rows.map((r) => r.original);
      const selectableRows = rows.filter(
        (r) => !(r.csr_form_count === 0 && r.checklist_count === 0)
      );
      const allSelected =
        selectableRows.length > 0 &&
        selectableRows.every((r) => selectedIds.has(r.id));
      return (
        <div className="flex justify-center">
          <Checkbox
            checked={allSelected}
            onCheckedChange={(checked) => onToggleAll(rows, !!checked)}
            aria-label="Select all"
            disabled={selectableRows.length === 0}
          />
        </div>
      );
    },
    cell: ({ row }) => {
      const item = row.original;
      const isDisabled =
        item.csr_form_count === 0 && item.checklist_count === 0;
      return (
        <div className="flex justify-center">
          <Checkbox
            checked={selectedIds.has(item.id)}
            onCheckedChange={() => onToggleRow(item.id)}
            aria-label={`Select row ${item.srNo}`}
            disabled={isDisabled}
          />
        </div>
      );
    },
    enableSorting: false,
    enableHiding: false,
    size: 40,
  },

  // ── Sr.No ─────────────────────────────────────────────────────────────────
  {
    accessorKey: "srNo",
    header: () => (
      <div className="text-center font-medium whitespace-nowrap">Sr.No</div>
    ),
    cell: ({ row }) => (
      <div className="text-center text-sm tabular-nums">
        {row.original.srNo}
      </div>
    ),
    enableSorting: false,
    enableHiding: false,
    size: 60,
  },

  // ── #ID : Subject ─────────────────────────────────────────────────────────
  {
    accessorKey: "name",
    header: () => (
      <div className="font-medium whitespace-nowrap text-left">
        #ID : Subject
      </div>
    ),
    cell: ({ row }) => {
      const { id, name } = row.original;
      return (
        <div className="flex flex-col gap-0.5 max-w-[300px]">
          <span className="text-xs text-muted-foreground font-mono">
            #{id}
          </span>
          <span className="text-sm font-medium text-foreground break-words whitespace-normal leading-snug">
            {name || "-"}
          </span>
        </div>
      );
    },
    enableSorting: false,
    enableHiding: false,
    size: 280,
  },

  // ── Requestor ─────────────────────────────────────────────────────────────
  {
    accessorKey: "full_name",
    header: () => (
      <div className="font-medium whitespace-nowrap">Requestor</div>
    ),
    cell: ({ row }) => (
      <div className="text-sm">{row.original.full_name || "-"}</div>
    ),
    enableSorting: false,
    size: 140,
  },

  // ── Status ────────────────────────────────────────────────────────────────
  {
    accessorKey: "ticket_status",
    header: () => (
      <div className="text-center font-medium whitespace-nowrap">Status</div>
    ),
    cell: ({ row }) => {
      const status = row.original.ticket_status;
      const variant =
        status === "Closed" || status === "Resolved"
          ? "default"
          : status === "Open" || status === "Reopen"
            ? "destructive"
            : "secondary";
      return (
        <div className="flex justify-center">
          <Badge variant={variant} className="text-xs capitalize">
            {status || "-"}
          </Badge>
        </div>
      );
    },
    enableSorting: false,
    size: 100,
  },

  // ── Closed/Total Visits ───────────────────────────────────────────────────
  {
    id: "visits",
    header: () => (
      <div className="text-center font-medium whitespace-nowrap">
        Closed/Total Visits
      </div>
    ),
    cell: ({ row }) => (
      <div className="text-center text-sm tabular-nums">
        {row.original.closed_work_order_count} /{" "}
        {row.original.total_work_order_count}
      </div>
    ),
    enableSorting: false,
    size: 140,
  },

  // ── SCR/Checklist ─────────────────────────────────────────────────────────
  {
    id: "scr_checklist",
    header: () => (
      <div className="text-center font-medium whitespace-nowrap">
        SCR/Checklist
      </div>
    ),
    cell: ({ row }) => (
      <div className="text-center text-sm tabular-nums">
        {row.original.csr_form_count} / {row.original.checklist_count}
      </div>
    ),
    enableSorting: false,
    size: 120,
  },

  // ── Reported Date ─────────────────────────────────────────────────────────
  {
    accessorKey: "reported_date",
    header: () => (
      <div className="text-center font-medium whitespace-nowrap">
        Reported Date
      </div>
    ),
    cell: ({ row }) => (
      <div className="text-center text-sm text-foreground whitespace-nowrap">
        {row.original.reported_date
          ? formatToIST(row.original.reported_date, {
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: undefined,
              minute: undefined,
              second: undefined,
            })
          : "-"}
      </div>
    ),
    enableSorting: false,
    size: 130,
  },

  // ── Source ────────────────────────────────────────────────────────────────
  {
    accessorKey: "source",
    header: () => (
      <div className="text-center font-medium whitespace-nowrap">Source</div>
    ),
    cell: ({ row }) => (
      <div className="flex justify-center">
        <Badge variant="outline" className="text-xs capitalize">
          {row.original.source || "-"}
        </Badge>
      </div>
    ),
    enableSorting: false,
    size: 100,
  },
];
