"use client";

import * as React from "react";
import { closestCenter, DndContext, KeyboardSensor, MouseSensor, TouchSensor, useSensor, useSensors, type DragEndEvent, type UniqueIdentifier } from "@dnd-kit/core";
import { restrictToVerticalAxis } from "@dnd-kit/modifiers";
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { flexRender, getCoreRowModel, getFacetedRowModel, getFacetedUniqueValues, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, useReactTable, type ColumnDef, type ColumnFiltersState, type Row, type SortingState, type VisibilityState } from "@tanstack/react-table";
import { ArrowUpRight, ChevronDown, GripVertical, Columns3 } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { authUtils } from "@/lib/auth-utils";
import { getStock } from "../../services";
import type { Scope, StockItem } from "../../types/warehousemanagerdashboard";
import { flattenStockTableRow, inStockClass, type FlatStockTableRow } from "../../lib/warehousemanager-dashboard-utils";
import { ScopeToggle } from "./shared-drawer";


// ── Drag handle ───────────────────────────────────────────────────────────────
function DragHandle({ id }: { id: number | string }) {
  const { attributes, listeners } = useSortable({ id });
  return (
    <Button
      {...attributes}
      {...listeners}
      variant="ghost"
      size="icon"
      className="text-muted-foreground size-7 hover:bg-transparent cursor-grab active:cursor-grabbing"
    >
      <GripVertical className="h-3.5 w-3.5" />
      <span className="sr-only">Drag to reorder</span>
    </Button>
  );
}

// ── Draggable row ─────────────────────────────────────────────────────────────
function DraggableRow({ row }: { row: Row<FlatStockTableRow> }) {
  const { transform, transition, setNodeRef, isDragging } = useSortable({
    id: row.original.id,
  });
  return (
    <TableRow
      data-state={row.getIsSelected() && "selected"}
      data-dragging={isDragging}
      ref={setNodeRef}
      className="relative z-0 data-[dragging=true]:z-10 data-[dragging=true]:opacity-80 hover:bg-muted/30"
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      {row.getVisibleCells().map((cell) => (
        <TableCell key={cell.id}>
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </TableCell>
      ))}
    </TableRow>
  );
}

// ── Columns ───────────────────────────────────────────────────────────────────
const columns: ColumnDef<FlatStockTableRow>[] = [
  {
    id: "drag",
    header: () => null,
    cell: ({ row }) => <DragHandle id={row.original.id} />,
    enableSorting: false,
    enableHiding: false,
  },
  {
    id: "no",
    header: () => <div className="text-center">No.</div>,
    cell: ({ row }) => (
      <div className="text-center text-xs text-muted-foreground tabular-nums">
        {row.index + 1}
      </div>
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: "serial_no",
    header: ({ column }) => (
      <button
        className="flex items-center gap-1 hover:text-foreground transition-colors"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Serial No.
        <ChevronDown className={cn("h-3 w-3 transition-transform", column.getIsSorted() === "asc" && "rotate-180")} />
      </button>
    ),
    cell: ({ row }) => (
      <span className="font-mono text-xs text-muted-foreground">{row.original.serial_no}</span>
    ),
  },
  {
    accessorKey: "name",
    header: ({ column }) => (
      <button
        className="flex items-center gap-1 hover:text-foreground transition-colors"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Item
        <ChevronDown className={cn("h-3 w-3 transition-transform", column.getIsSorted() === "asc" && "rotate-180")} />
      </button>
    ),
    cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
    enableHiding: false,
  },
  {
    accessorKey: "asset_code",
    header: "Code",
    cell: ({ row }) => <span className="text-muted-foreground">{row.original.asset_code}</span>,
  },
  {
    accessorKey: "inventory_type",
    header: "Inventory Type",
    cell: ({ row }) => (
      <div className="text-center">
        <Badge variant="outline" className="text-xs">{row.original.inventory_type}</Badge>
      </div>
    ),
  },
  {
    accessorKey: "total_qty",
    header: () => <div className="text-center">Total</div>,
    cell: ({ row }) => (
      <div className="text-center font-semibold tabular-nums">{row.original.total_qty}</div>
    ),
  },
  {
    accessorKey: "in_stock",
    header: () => <div className="text-center">In Stock</div>,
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
    header: ({ column }) => (
      <button
        className="flex items-center gap-1 hover:text-foreground transition-colors"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        Location
        <ChevronDown className={cn("h-3 w-3 transition-transform", column.getIsSorted() === "asc" && "rotate-180")} />
      </button>
    ),
    cell: ({ row }) => <span className="text-muted-foreground">{row.original.location}</span>,
  },
];

// ── Main component ────────────────────────────────────────────────────────────
export function StockTable({
  scope,
  onScopeChange,
  viewAllHref = "/stock",
}: {
  scope: Scope;
  onScopeChange: (s: Scope) => void;
  viewAllHref?: string;
}) {
  const [data, setData] = React.useState<FlatStockTableRow[]>([]);
  const [loading, setLoading] = React.useState(false);

  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = React.useState({});
  const [pagination, setPagination] = React.useState({ pageIndex: 0, pageSize: 10 });

  const sortableId = React.useId();
  const sensors = useSensors(
    useSensor(MouseSensor, {}),
    useSensor(TouchSensor, {}),
    useSensor(KeyboardSensor, {}),
  );

  React.useEffect(() => {
    const fetch = async () => {
      const token = authUtils.getToken();
      if (!token) return;
      setLoading(true);
      try {
        const res = await getStock(token, 1, scope);
        if (res.status) {
          setData((res.data[0]?.results ?? []).map(flattenStockTableRow));
        }
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [scope]);

  const dataIds = React.useMemo<UniqueIdentifier[]>(
    () => data.map((r) => r.id),
    [data],
  );

  const table = useReactTable({
    data,
    columns,
    state: { sorting, columnVisibility, rowSelection, columnFilters, pagination },
    getRowId: (row) => String(row.id),
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFacetedRowModel: getFacetedRowModel(),
    getFacetedUniqueValues: getFacetedUniqueValues(),
  });

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (active && over && active.id !== over.id) {
      setData((prev) => {
        const oldIndex = dataIds.indexOf(active.id);
        const newIndex = dataIds.indexOf(over.id);
        return arrayMove(prev, oldIndex, newIndex);
      });
    }
  }

  return (
    <div className="flex flex-col gap-0 overflow-hidden rounded-xl border bg-card shadow-xs h-[500px]">

      {/* ── Header ── */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-border/60 shrink-0">
        <span className="text-base font-semibold text-card-foreground">Stock</span>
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
                .filter((c) => typeof c.accessorFn !== "undefined" && c.getCanHide())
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

          <Button
            variant="outline"
            size="sm"
            className="h-7 text-xs gap-1 text-blue-600 border-blue-200 hover:bg-blue-50 hover:text-blue-700 dark:text-blue-400 dark:border-blue-800 dark:hover:bg-blue-950"
            asChild
          >
            <Link href={viewAllHref}>
              View All
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </Button>
        </div>
      </div>

      {/* ── Table ── */}
      <div className="flex-1 overflow-auto">
        <DndContext
          collisionDetection={closestCenter}
          modifiers={[restrictToVerticalAxis]}
          onDragEnd={handleDragEnd}
          sensors={sensors}
          id={sortableId}
        >
          <Table>
            <TableHeader className="sticky top-0 bg-muted/60 z-10">
              {table.getHeaderGroups().map((hg) => (
                <TableRow key={hg.id}>
                  {hg.headers.map((header) => (
                    <TableHead key={header.id} colSpan={header.colSpan}>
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
                Array.from({ length: 12 }).map((_, i) => (
                  <TableRow key={i}>
                    {columns.map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>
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
                <SortableContext items={dataIds} strategy={verticalListSortingStrategy}>
                  {table.getRowModel().rows.map((row) => (
                    <DraggableRow key={row.id} row={row} />
                  ))}
                </SortableContext>
              )}
            </TableBody>
          </Table>
        </DndContext>
      </div>
    </div>
  );
}