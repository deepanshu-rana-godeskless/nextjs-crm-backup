"use client";

import * as React from "react";
import {
  ColumnFiltersState,
  SortingState,
  VisibilityState,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";
import { fieldServiceResolutionColumns } from "./field-service-resolution-columns";
import type {
  BulkDownloadRow,
  BulkDownloadTableRow,
} from "@/app/(main)/core/reports/types/reports";

// ============================================================================
// PAGINATION FOOTER
// ============================================================================

function PaginationFooter({
  currentPage,
  totalPages,
  totalCount,
  pageSize = 20,
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
}) {
  const { startItem, endItem } = React.useMemo(() => {
    if (totalCount === 0) return { startItem: 0, endItem: 0 };
    return {
      startItem: (currentPage - 1) * pageSize + 1,
      endItem: Math.min(currentPage * pageSize, totalCount),
    };
  }, [currentPage, pageSize, totalCount]);

  const isFirstPage = currentPage <= 1;
  const isLastPage = currentPage >= totalPages || totalPages === 0;

  const goToPage = (page: number) => {
    if (!onPageChange) return;
    onPageChange(Math.max(1, Math.min(page, totalPages)));
  };

  return (
    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 px-2 mt-4">
      <p className="text-sm text-muted-foreground">
        {totalCount === 0 ? (
          "No tickets found"
        ) : (
          <>
            Showing {startItem.toLocaleString()}–{endItem.toLocaleString()} of{" "}
            {totalCount.toLocaleString()} tickets
          </>
        )}
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8 hidden lg:flex"
          onClick={() => goToPage(1)}
          disabled={isFirstPage}
          title="First page"
        >
          <ChevronsLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          onClick={() => goToPage(currentPage - 1)}
          disabled={isFirstPage}
          title="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="flex items-center justify-center min-w-[90px] text-sm font-medium px-2">
          Page {currentPage} of {totalPages || 1}
        </span>
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8"
          onClick={() => goToPage(currentPage + 1)}
          disabled={isLastPage}
          title="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="h-8 w-8 hidden lg:flex"
          onClick={() => goToPage(totalPages)}
          disabled={isLastPage}
          title="Last page"
        >
          <ChevronsRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

// ============================================================================
// MAIN DATA TABLE
// ============================================================================

interface FieldServiceResolutionDataTableProps {
  data: BulkDownloadRow[];
  currentPage: number;
  totalPages: number;
  totalCount: number;
  pageSize?: number;
  loading?: boolean;
  selectedIds: Set<number>;
  onToggleRow: (id: number) => void;
  onToggleAll: (rows: BulkDownloadTableRow[], checked: boolean) => void;
  onPageChange?: (page: number) => void;
}

export function FieldServiceResolutionDataTable({
  data,
  currentPage,
  totalPages,
  totalCount,
  pageSize = 20,
  loading = false,
  selectedIds,
  onToggleRow,
  onToggleAll,
  onPageChange,
}: FieldServiceResolutionDataTableProps) {
  const tableData: BulkDownloadTableRow[] = React.useMemo(
    () =>
      data.map((item, index) => ({
        ...item,
        srNo: (currentPage - 1) * pageSize + index + 1,
      })),
    [data, currentPage, pageSize]
  );

  const columns = React.useMemo(
    () => fieldServiceResolutionColumns(selectedIds, onToggleRow, onToggleAll),
    [selectedIds, onToggleRow, onToggleAll]
  );

  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] =
    React.useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({});

  const table = useReactTable({
    data: tableData,
    columns,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onColumnVisibilityChange: setColumnVisibility,
    state: { sorting, columnFilters, columnVisibility },
  });

  // ── Loading skeleton ──────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="space-y-4">
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader className="bg-muted sticky top-0 z-10">
              {table.getHeaderGroups().map((hg) => (
                <TableRow key={hg.id}>
                  {hg.headers.map((h) => (
                    <TableHead key={h.id}>
                      {h.isPlaceholder
                        ? null
                        : flexRender(
                            h.column.columnDef.header,
                            h.getContext()
                          )}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody>
              {Array.from({ length: 10 }).map((_, i) => (
                <TableRow key={i}>
                  {columns.map((_, j) => (
                    <TableCell key={j}>
                      <Skeleton className="h-7 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    );
  }

  // ── Table (handles both data and empty state with headers visible) ────────
  return (
    <div className="space-y-4">
      <div className="border rounded-lg overflow-auto">
        <Table>
          <TableHeader className="bg-muted sticky top-0 z-10">
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((h) => (
                  <TableHead
                    key={h.id}
                    style={{ width: h.column.columnDef.size }}
                  >
                    {h.isPlaceholder
                      ? null
                      : flexRender(
                          h.column.columnDef.header,
                          h.getContext()
                        )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {tableData.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-32 text-center text-muted-foreground"
                >
                  No tickets found for the selected filters.
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={
                    selectedIds.has(row.original.id) ? "selected" : undefined
                  }
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <PaginationFooter
        currentPage={currentPage}
        totalPages={totalPages}
        totalCount={totalCount}
        pageSize={pageSize}
        onPageChange={onPageChange}
      />
    </div>
  );
}
