"use client";

import * as React from "react";
import { flexRender, getCoreRowModel, getSortedRowModel, useReactTable, type ColumnDef, type SortingState } from "@tanstack/react-table";
import { ChevronDown, Columns3 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { authUtils } from "@/lib/auth-utils";
import { getStock } from "../../services";
import type { Scope } from "../../types/warehousemanagerdashboard";
import { flattenStockTableRow, inStockClass, type FlatStockTableRow } from "../../lib/warehousemanager-dashboard-utils";
import { ScopeToggle } from "./shared-drawer";
import { FooterPagination } from "./footer-pagination";

const PAGE_SIZE = 20;

//
// ─────────────────────────────────────────
// Sortable Header
// ─────────────────────────────────────────
//
function SortableHeader({ column, title }: any) {
  return (
    <button
      className="flex items-center gap-1"
      onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
    >
      {title}
      <ChevronDown
        className={cn(
          "h-3 w-3 transition-transform",
          column.getIsSorted() === "asc" && "rotate-180"
        )}
      />
    </button>
  );
}

//
// ─────────────────────────────────────────
// Columns
// ─────────────────────────────────────────
//
const columns: ColumnDef<FlatStockTableRow>[] = [
  {
    id: "no",
    header: () => <div className="text-center">No.</div>,
    cell: ({ row, table }) => {
      const { pageIndex, pageSize } = table.getState().pagination;
      return (
        <div className="text-center text-xs text-muted-foreground tabular-nums">
          {pageIndex * pageSize + row.index + 1}
        </div>
      );
    },
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "serial_no",
    header: ({ column }) => <SortableHeader column={column} title="Serial No." />,
    cell: ({ row }) => (
      <span className="font-mono text-xs text-muted-foreground">
        {row.original.serial_no}
      </span>
    ),
  },
  {
    accessorKey: "name",
    header: ({ column }) => <SortableHeader column={column} title="Item" />,
    cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
  },
  {
    accessorKey: "asset_code",
    header: ({ column }) => <SortableHeader column={column} title="Code" />,
    cell: ({ row }) => (
      <span className="text-muted-foreground">{row.original.asset_code}</span>
    ),
  },
  {
    accessorKey: "inventory_type",
    header: ({ column }) => <SortableHeader column={column} title="Inventory Type" />,
    cell: ({ row }) => (
      <div className="text-center">
        <Badge variant="outline" className="text-xs">
          {row.original.inventory_type}
        </Badge>
      </div>
    ),
  },
  {
    accessorKey: "total_qty",
    header: ({ column }) => <SortableHeader column={column} title="Total" />,
    cell: ({ row }) => (
      <div className="text-center font-semibold tabular-nums">
        {row.original.total_qty}
      </div>
    ),
  },
  {
    accessorKey: "in_stock",
    header: ({ column }) => <SortableHeader column={column} title="In Stock" />,
    cell: ({ row }) => {
      const v = row.original.in_stock;
      const t = row.original.total_qty;
      return (
        <div className={cn("text-center font-semibold tabular-nums", inStockClass(v, t))}>
          {v}
        </div>
      );
    },
  },
  {
    accessorKey: "location",
    header: ({ column }) => <SortableHeader column={column} title="Location" />,
    cell: ({ row }) => (
      <div className="max-w-[180px]">
        <Tooltip>
          <TooltipTrigger asChild>
            <span className="block truncate text-muted-foreground cursor-pointer">
              {row.original.location}
            </span>
          </TooltipTrigger>
          <TooltipContent>
            {row.original.location}
          </TooltipContent>
        </Tooltip>
      </div>
    ),
  },
];

//
// ─────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────
//
export function StockTable({
  scope,
  onScopeChange,
}: {
  scope: Scope;
  onScopeChange: (s: Scope) => void;
}) {
  const [data, setData] = React.useState<FlatStockTableRow[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [serverTotalPages, setServerTotalPages] = React.useState(1);
  const [totalCount, setTotalCount] = React.useState(0);
  const [pageIndex, setPageIndex] = React.useState(0);
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnVisibility, setColumnVisibility] = React.useState({});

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
    columns,
    state: {
      sorting,
      pagination: { pageIndex, pageSize: PAGE_SIZE },
      columnVisibility,
    },
    getRowId: (row) => String(row.id),
    manualPagination: true,
    pageCount: serverTotalPages,
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border bg-card shadow-xs h-[500px]">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 border-b shrink-0">
        <span className="text-base font-semibold">Stock</span>

        <div className="flex items-center gap-2">
          <ScopeToggle scope={scope} onChange={onScopeChange} />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-7 gap-1 text-xs">
                <Columns3 className="h-3.5 w-3.5" />
                Columns
                <ChevronDown className="h-3 w-3" />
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
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <Table>
          <TableHeader className="sticky top-0 bg-muted/60 z-10">
            {table.getHeaderGroups().map((hg) => (
              <TableRow key={hg.id}>
                {hg.headers.map((header) => (
                  <TableHead key={header.id}>
                    {flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {loading ? (
              Array.from({ length: PAGE_SIZE }).map((_, i) => (
                <TableRow key={i}>
                  {columns.map((_, j) => (
                    <TableCell key={j}>
                      <Skeleton className="h-4 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : table.getRowModel().rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="py-14 text-center text-sm text-muted-foreground">
                  No stock found
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} className="hover:bg-muted/30">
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