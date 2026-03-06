"use client";

import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { formatToIST } from "@/lib/utils";
import { PriorityBadge, StatusBadge } from "@/app/(main)/core/reports/lib/visit-ageing-report-utils";
import type { VisitAgeingReportTableRow } from "@/app/(main)/core/reports/types/reports";

// ============================================================================
// COLUMN DEFINITIONS
// ============================================================================

export const visitAgeingReportColumns: ColumnDef<VisitAgeingReportTableRow>[] = [
  // ── Sr.No ────────────────────────────────────────────────────────────────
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

  // ── Name (ID + title) ────────────────────────────────────────────────────
  {
    accessorKey: "name",
    header: () => (
      <div className="font-medium whitespace-nowrap text-left">Name</div>
    ),
    cell: ({ row }) => {
      const { id, name } = row.original;
      return (
        <div className="flex flex-col gap-0.5 max-w-[290px]">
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
    size: 260,
  },

  // ── Visit Status ──────────────────────────────────────────────────────────
  {
    accessorKey: "status",
    header: () => (
      <div className="text-center font-medium whitespace-nowrap">Visit Status</div>
    ),
    cell: ({ row }) => (
      <div className="flex justify-center">
        <StatusBadge status={row.original.status} />
      </div>
    ),
    enableSorting: false,
    size: 180,
  },

  // ── Visit Priority ────────────────────────────────────────────────────────
  {
    accessorKey: "visit_priority",
    header: () => (
      <div className="text-center font-medium whitespace-nowrap">Visit Priority</div>
    ),
    cell: ({ row }) => (
      <div className="flex justify-center">
        <PriorityBadge priority={row.original.visit_priority} />
      </div>
    ),
    enableSorting: false,
    size: 120,
  },

  // ── Scheduled Date ────────────────────────────────────────────────────────
  {
    accessorKey: "scheduled_date",
    header: () => (
      <div className="text-center font-medium whitespace-nowrap">Scheduled Date</div>
    ),
    cell: ({ row }) => (
      <div className="text-center text-sm text-foreground whitespace-nowrap">
        {row.original.scheduled_date ?? "-"}
      </div>
    ),
    enableSorting: false,
    size: 120,
  },

  // ── Creation Date ─────────────────────────────────────────────────────────
  {
    accessorKey: "created_at",
    header: () => (
      <div className="text-center font-medium whitespace-nowrap">Creation Date</div>
    ),
    cell: ({ row }) => (
      <div className="text-center text-sm text-foreground whitespace-nowrap">
        {row.original.created_at ? formatToIST(row.original.created_at) : "-"}
      </div>
    ),
    enableSorting: false,
    size: 170,
  },

  // ── Visit Age ─────────────────────────────────────────────────────────────
  {
    accessorKey: "ticket_age",
    header: () => (
      <div className="text-center font-medium whitespace-nowrap">Visit Age</div>
    ),
    cell: ({ row }) => (
      <div className="text-center text-sm font-medium text-foreground whitespace-nowrap">
        {row.original.ticket_age || "-"}
      </div>
    ),
    enableSorting: false,
    size: 200,
  },
];
