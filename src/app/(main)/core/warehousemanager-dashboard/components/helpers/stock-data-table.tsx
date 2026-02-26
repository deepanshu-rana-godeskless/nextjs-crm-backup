"use client";

import * as React from "react";
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type SortingState,
  type ColumnFiltersState,
  type VisibilityState,
} from "@tanstack/react-table";
import { Columns3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { authUtils } from "@/lib/auth-utils";
import { getStock } from "../../services";
import type { Scope } from "../../types/warehousemanagerdashboard";
import {
  flattenStockTableRow,
  type FlatStockTableRow,
} from "../../lib/warehousemanager-dashboard-utils";
import { FooterPagination } from "./footer-pagination";
import { stockColumns } from "./stock-columns";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 20;

export function StockDataTable({
  scope
}: {
  scope: Scope;
}) {
  const [data, setData] = React.useState<FlatStockTableRow[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [serverTotalPages, setServerTotalPages] = React.useState(1);
  const [totalCount, setTotalCount] = React.useState(0);
  const [pageIndex, setPageIndex] = React.useState(0);

  // Point 4: standard TanStack sorting — same shape as RequestorDataTable
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});

  React.useEffect(() => {
    const fetchPage = async () => {
      const token = authUtils.getToken();
      if (!token) return;
      setLoading(true);
      try {
        const res = await getStock(token, pageIndex + 1, scope);
        if (res.status) {
          setData((res.data[0]?.results ?? []).map(flattenStockTableRow));
          setServerTotalPages(res.data[0]?.total_pages ?? 1);
          setTotalCount(res.data[0]?.count ?? 0);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchPage();
  }, [scope, pageIndex]);

  React.useEffect(() => {
    setPageIndex(0);
  }, [scope]);

  const table = useReactTable({
    data,
    columns: stockColumns,
    manualPagination: true,
    pageCount: serverTotalPages,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      pagination: { pageIndex, pageSize: PAGE_SIZE },
    },
    getRowId: (row) => String(row.id),
  });

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border bg-card shadow-xs h-[500px]">
      {/* Header — Point 1: ScopeToggle removed; only Columns picker remains */}
      <div className="flex items-center justify-between px-5 py-3 border-b shrink-0">
        <span className="text-base font-semibold">Stock</span>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="h-7 gap-1 text-xs">
              <Columns3 className="h-3.5 w-3.5" />
              Columns
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            {table
              .getAllColumns()
              .filter((col) => col.getCanHide())
              .map((col) => (
                <DropdownMenuCheckboxItem
                  key={col.id}
                  className="capitalize text-xs"
                  checked={col.getIsVisible()}
                  onCheckedChange={(v) => col.toggleVisibility(!!v)}
                >
                  {col.id.replace(/_/g, " ")}
                </DropdownMenuCheckboxItem>
              ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Table — Point 4: bg-muted/50 header like RequestorDataTable, no custom sort icons */}
      <div className="flex-1 overflow-auto min-w-0">
        {/* min-w-[700px] ensures all columns always render; outer div scrolls */}
        <Table className="min-w-[700px]">
          <TableHeader>
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((header) => (
                  <TableHead key={header.id} className="bg-muted/50">
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {loading ? (
              Array.from({ length: PAGE_SIZE }).map((_, i) => (
                <TableRow key={i}>
                  {stockColumns.map((_, j) => (
                    <TableCell key={j} className="py-3">
                      <Skeleton className="h-6 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : table.getRowModel().rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={stockColumns.length} className="py-8 text-center">
                  <p className="text-muted-foreground">No stock found.</p>
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} className="hover:bg-muted/50 transition-colors">
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className={cn(
                        "py-3",
                        cell.column.id === "location" && "max-w-[100px]"
                      )}
                    >
                      {flexRender(cell.column.columnDef.cell,cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t shrink-0">
        <FooterPagination
          currentPage={pageIndex + 1}
          totalPages={serverTotalPages}
          totalCount={totalCount}
          pageSize={PAGE_SIZE}
          loading={loading}
          onPageChange={(p) => setPageIndex(p - 1)}
          itemLabel="items"
        />
      </div>
    </div>
  );
}