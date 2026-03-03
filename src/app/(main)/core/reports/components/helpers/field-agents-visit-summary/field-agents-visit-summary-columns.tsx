"use client";

import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { Badge } from "@/components/ui/badge";
import { formatSecondsToMinutes } from "@/app/(main)/core/reports/lib/field-agent-visit-summary-utils";
import type { AgentReportTableRow } from "@/app/(main)/core/reports/types/reports";

// ============================================================================
// TIME FORMATTER (kept for backward compatibility if needed)
// Converts seconds → minutes with 2 decimal places via utils import
// ============================================================================

export function formatSecondsToHHMM(seconds: number): string {
  return formatSecondsToMinutes(seconds);
}

// ============================================================================
// COLUMN DEFINITIONS
// ============================================================================

/**
 * @param showSource - true when clientInfo.crm_type !== 'GoDeskless'
 */
export const agentVisitSummaryColumns = (
  showSource: boolean
): ColumnDef<AgentReportTableRow>[] => {
  const columns: ColumnDef<AgentReportTableRow>[] = [
    // ── Sr.No ──────────────────────────────────────────────────────────────
    {
      accessorKey: "srNo",
      header: () => (
        <div className="text-center font-medium break-words whitespace-normal leading-snug">Sr.No</div>
      ),
      cell: ({ row }) => (
        <div className="text-center text-sm tabular-nums">{row.original.srNo}</div>
      ),
      enableSorting: false,
      enableHiding: false,
      size: 60,
    },

    // ── Name ───────────────────────────────────────────────────────────────
    {
      accessorKey: "full_name",
      header: ({ column }) => <DataTableColumnHeader column={column} title="Name" className="break-words whitespace-normal leading-snug" />,
      cell: ({ row }) => (
        <div className="text-sm font-medium max-w-[70px] break-words whitespace-normal leading-snug">
          {row.original.full_name || "-"}
        </div>
      ),
      enableHiding: false,
      enableSorting: false,
      size: 70,
    },

    // ── Open ───────────────────────────────────────────────────────────────
    {
      accessorKey: "open_visits",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Open" className="justify-center break-words whitespace-normal leading-snug" />
      ),
      cell: ({ row }) => (
        <div className="text-center text-sm max-w-[60px] break-words whitespace-normal leading-snug">{row.original.open_visits}</div>
      ),
      enableSorting: false,
      size: 70,
    },

    // ── Closed ─────────────────────────────────────────────────────────────
    {
      accessorKey: "closed_visits",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Closed" className="justify-center break-words whitespace-normal leading-snug" />
      ),
      cell: ({ row }) => (
        <div className="text-center text-sm max-w-[60px] break-words whitespace-normal leading-snug">{row.original.closed_visits}</div>
      ),
      enableSorting: false,
      size: 70,
    },

    // ── Resolved ───────────────────────────────────────────────────────────
    {
      accessorKey: "resolved_visits",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Resolved" className="justify-center break-words whitespace-normal leading-snug" />
      ),
      cell: ({ row }) => (
        <div className="text-center text-sm max-w-[65px] break-words whitespace-normal leading-snug">{row.original.resolved_visits}</div>
      ),
      enableSorting: false,
      size: 75,
    },

    // ── Total Visits ───────────────────────────────────────────────────────
    {
      accessorKey: "total_visits",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Total Visits" className="justify-center break-words whitespace-normal leading-snug" />
      ),
      cell: ({ row }) => (
        <div className="text-center text-sm font-semibold max-w-[70px] break-words whitespace-normal leading-snug">{row.original.total_visits}</div>
      ),
      enableSorting: false,
      size: 85,
    },

    // ── Avg Response Time ──────────────────────────────────────────────────
    {
      accessorKey: "avg_response_time",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Avg Response Time" className="justify-center break-words whitespace-normal leading-snug" />
      ),
      cell: ({ row }) => (
        <div className="text-center text-sm tabular-nums max-w-[100px] break-words whitespace-normal leading-snug">
          {formatSecondsToHHMM(row.original.avg_response_time)}
        </div>
      ),
      enableSorting: false,
      size: 120,
    },

    // ── Avg Resolution Time ────────────────────────────────────────────────
    {
      accessorKey: "avg_resolution_time",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Avg Resolution Time" className="justify-center break-words whitespace-normal leading-snug" />
      ),
      cell: ({ row }) => (
        <div className="text-center text-sm tabular-nums max-w-[110px] break-words whitespace-normal leading-snug">
          {formatSecondsToHHMM(row.original.avg_resolution_time)}
        </div>
      ),
      enableSorting: false,
      size: 130,
    },

    // ── Travel Time ────────────────────────────────────────────────────────
    {
      accessorKey: "total_travel_time",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Travel Time" className="justify-center break-words whitespace-normal leading-snug" />
      ),
      cell: ({ row }) => (
        <div className="text-center text-sm tabular-nums max-w-[90px] break-words whitespace-normal leading-snug">
          {formatSecondsToHHMM(row.original.total_travel_time)}
        </div>
      ),
      enableSorting: false,
      size: 100,
    },

    // ── Total Time ─────────────────────────────────────────────────────────
    {
      accessorKey: "total_time",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Total Time" className="justify-center break-words whitespace-normal leading-snug" />
      ),
      cell: ({ row }) => (
        <div className="text-center text-sm tabular-nums max-w-[90px] break-words whitespace-normal leading-snug">
          {formatSecondsToHHMM(row.original.total_time)}
        </div>
      ),
      enableSorting: false,
      size: 100,
    },
  ];

  // ── Source (conditional) ────────────────────────────────────────────────
  if (showSource) {
    columns.push({
      accessorKey: "source",
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title="Source" className="justify-center break-words whitespace-normal leading-snug" />
      ),
      cell: ({ row }) => (
        <div className="flex justify-center">
          <Badge variant="outline" className="text-xs capitalize">
            {row.original.source || "-"}
          </Badge>
        </div>
      ),
      enableSorting: false,
      size: 90,
    });
  }

  return columns;
};
