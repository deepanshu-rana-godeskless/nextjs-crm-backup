"use client";

import type { ColumnDef, Column } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { ChevronsUpDown, ChevronUp, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRef, useState, useEffect } from "react";
import {
  inStockClass,
  type FlatStockTableRow,
} from "../../lib/warehousemanager-dashboard-utils";

// ── Sortable column header ────────────────────────────────────────────────────
function SortableHeader<T>({
  column,
  label,
  align = "left",
}: {
  column: Column<T, unknown>;
  label: string;
  align?: "left" | "center";
}) {
  const sorted = column.getIsSorted();
  return (
    <Button
      variant="ghost"
      size="sm"
      className={cn(
        "h-8 gap-1 font-medium text-xs data-[state=open]:bg-accent",
        align === "center" ? "w-full justify-center" : "-ml-3",
      )}
      onClick={column.getToggleSortingHandler()}
    >
      {label}
      {sorted === "asc" ? (
        <ChevronUp className="h-3.5 w-3.5" />
      ) : sorted === "desc" ? (
        <ChevronDown className="h-3.5 w-3.5" />
      ) : (
        <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground" />
      )}
    </Button>
  );
}

// ── Location cell — tooltip only when text is actually truncated ──────────────
function LocationCell({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [truncated, setTruncated] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (el) setTruncated(el.scrollWidth > el.clientWidth);
  }, [text]);

  const span = (
    <span
      ref={ref}
      className="block truncate max-w-[120px] text-muted-foreground"
    >
      {text}
    </span>
  );

  if (!truncated) return span;

  return (
    <Tooltip>
      <TooltipTrigger asChild>{span}</TooltipTrigger>
      <TooltipContent>{text}</TooltipContent>
    </Tooltip>
  );
}

// ── Column definitions ────────────────────────────────────────────────────────
export const stockColumns: ColumnDef<FlatStockTableRow>[] = [
  {
    id: "no",
    header: "No.",
    enableSorting: false,
    cell: ({ row, table }) => {
      const { pageIndex, pageSize } = table.getState().pagination;
      return (
        <div className="text-center text-xs text-muted-foreground tabular-nums">
          {pageIndex * pageSize + row.index + 1}
        </div>
      );
    },
  },
  {
    accessorKey: "serial_no",
    enableSorting: true,
    header: ({ column }) => <SortableHeader column={column} label="Serial No." />,
    cell: ({ row }) => (
      <span className="font-mono text-xs text-muted-foreground">
        {row.original.serial_no}
      </span>
    ),
  },
  {
    accessorKey: "name",
    enableSorting: true,
    header: ({ column }) => <SortableHeader column={column} label="Name" />,
    cell: ({ row }) => (
      <span className="font-medium">{row.original.name}</span>
    ),
  },
  {
    accessorKey: "asset_code",
    enableSorting: true,
    header: ({ column }) => <SortableHeader column={column} label="Code" />,
    cell: ({ row }) => (
      <span className="text-muted-foreground">{row.original.asset_code}</span>
    ),
  },
  {
    accessorKey: "inventory_type",
    enableSorting: true,
    header: ({ column }) => <SortableHeader column={column} label="Inventory Type" />,
    cell: ({ row }) => (
      <Badge variant="outline" className="text-xs font-normal">
        {row.original.inventory_type}
      </Badge>
    ),
  },
  {
    accessorKey: "total_qty",
    enableSorting: true,
    header: ({ column }) => <SortableHeader column={column} label="Total" align="center" />,
    cell: ({ row }) => (
      <div className="text-center font-semibold tabular-nums">
        {row.original.total_qty}
      </div>
    ),
  },
  {
    accessorKey: "in_stock",
    enableSorting: true,
    header: ({ column }) => <SortableHeader column={column} label="In Stock" align="center" />,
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
    enableSorting: true,
    header: ({ column }) => <SortableHeader column={column} label="Location" />,
    cell: ({ row }) => <LocationCell text={row.original.location} />,
  },
];