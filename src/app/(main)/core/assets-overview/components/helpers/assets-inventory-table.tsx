"use client";

import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import Image from "next/image";
import { Search, SlidersHorizontal } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DataTable } from "@/components/data-table/data-table";
import { DataTablePagination } from "@/components/data-table/data-table-pagination";
import { useDataTableInstance } from "@/hooks/use-data-table-instance";

// ──────────── Types ────────────

type AssetStatus = "Deployed" | "Available" | "In Repair" | "Faulty" | "Maintenance";
type AssetCategory = "Hardware" | "Consumable" | "Vehicle" | "Equipment";

interface InventoryAsset {
  id: string;
  srNo: number;
  name: string;
  image: string;
  location: string;
  assignee: { name: string; avatar: string };
  category: AssetCategory;
  status: AssetStatus;
}

// ──────────── Status Badge Styles ────────────

const STATUS_STYLES: Record<AssetStatus, string> = {
  Deployed:
    "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800",
  Available:
    "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800",
  "In Repair":
    "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-800",
  Faulty:
    "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-800",
  Maintenance:
    "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/40 dark:text-orange-400 dark:border-orange-800",
};

const STATUS_DOT: Record<AssetStatus, string> = {
  Deployed: "bg-amber-500",
  Available: "bg-emerald-500",
  "In Repair": "bg-red-500",
  Faulty: "bg-red-500",
  Maintenance: "bg-orange-500",
};

// ──────────── Demo Data ────────────

const DEMO_ASSETS: InventoryAsset[] = [
  {
    id: "ast-1",
    srNo: 1,
    name: "Diesel Generator 500kVA",
    image: "/fieldlink/assets/locations/acme.png",
    location: "7529 E. Pecan St.",
    assignee: { name: "Cameron William", avatar: "" },
    category: "Equipment",
    status: "Maintenance",
  },
  {
    id: "ast-2",
    srNo: 2,
    name: "Fiber Optic Splicer",
    image: "/fieldlink/assets/locations/miner.png",
    location: "775 Rolling Green Rd.",
    assignee: { name: "Albert Flores", avatar: "" },
    category: "Hardware",
    status: "Available",
  },
  {
    id: "ast-3",
    srNo: 3,
    name: "Thermal Camera TI-450",
    image: "/fieldlink/assets/locations/techvista.png",
    location: "3605 Parker Rd.",
    assignee: { name: "Ralph Edwards", avatar: "" },
    category: "Equipment",
    status: "Faulty",
  },
  {
    id: "ast-4",
    srNo: 4,
    name: "Cable Tester Pro",
    image: "/fieldlink/assets/locations/greenfield.png",
    location: "7529 E. Pecan St.",
    assignee: { name: "Annette Black", avatar: "" },
    category: "Hardware",
    status: "In Repair",
  },
  {
    id: "ast-5",
    srNo: 5,
    name: "Safety Harness Kit",
    image: "/fieldlink/assets/locations/acme.png",
    location: "8080 Railroad St.",
    assignee: { name: "Jacob Jones", avatar: "" },
    category: "Consumable",
    status: "Maintenance",
  },
  {
    id: "ast-6",
    srNo: 6,
    name: "Utility Truck Ford F-350",
    image: "/fieldlink/assets/locations/miner.png",
    location: "3605 Parker Rd.",
    assignee: { name: "Floyd Miles", avatar: "" },
    category: "Vehicle",
    status: "Deployed",
  },
  {
    id: "ast-7",
    srNo: 7,
    name: "Power Drill DeWalt 20V",
    image: "/fieldlink/assets/locations/greenfield.png",
    location: "775 Rolling Green Rd.",
    assignee: { name: "Guy Hawkins", avatar: "" },
    category: "Equipment",
    status: "Maintenance",
  },
  {
    id: "ast-8",
    srNo: 8,
    name: "Multimeter Fluke 87V",
    image: "/fieldlink/assets/locations/techvista.png",
    location: "3605 Parker Rd.",
    assignee: { name: "Arlene McCoy", avatar: "" },
    category: "Hardware",
    status: "In Repair",
  },
  {
    id: "ast-9",
    srNo: 9,
    name: "Ladder Extension 28ft",
    image: "/fieldlink/assets/locations/acme.png",
    location: "3890 Poplar Dr.",
    assignee: { name: "Leslie Alexander", avatar: "" },
    category: "Equipment",
    status: "Available",
  },
  {
    id: "ast-10",
    srNo: 10,
    name: "PPE Helmet Batch",
    image: "/fieldlink/assets/locations/miner.png",
    location: "1234 E Purwokerto",
    assignee: { name: "Devon Lane", avatar: "" },
    category: "Consumable",
    status: "Deployed",
  },
];

// ──────────── Column Definitions ────────────

const columns: ColumnDef<InventoryAsset>[] = [
  {
    accessorKey: "srNo",
    header: () => <div className="text-center">ID</div>,
    cell: ({ row }) => (
      <div className="text-center text-sm text-muted-foreground tabular-nums">
        {row.original.srNo}
      </div>
    ),
    size: 50,
    enableSorting: false,
  },
  {
    accessorKey: "name",
    header: () => <div className="text-center">Asset Name</div>,
    cell: ({ row }) => (
      <div className="flex items-center justify-center gap-2.5">
        <span className="text-sm font-medium truncate max-w-[200px]">
          {row.original.name}
        </span>
      </div>
    ),
  },
  {
    accessorKey: "location",
    header: () => <div className="text-center">Location</div>,
    cell: ({ row }) => (
      <div className="text-center text-sm text-muted-foreground">
        {row.original.location}
      </div>
    ),
  },
  {
    id: "assignee",
    header: () => <div className="text-center">Assigned To</div>,
    accessorFn: (row) => row.assignee.name,
    cell: ({ row }) => {
      const { name, avatar } = row.original.assignee;
      const initials = name
        .split(" ")
        .map((n) => n[0])
        .join("");
      return (
        <div className="flex items-center justify-center gap-2">
          <Avatar className="w-6 h-6">
            {avatar && <AvatarImage src={avatar} alt={name} />}
            <AvatarFallback className="text-[10px]">{initials}</AvatarFallback>
          </Avatar>
          <span className="text-sm">{name}</span>
        </div>
      );
    },
  },
  {
    accessorKey: "category",
    header: () => <div className="text-center">Category</div>,
    cell: ({ row }) => (
      <div className="text-center text-sm text-muted-foreground">
        {row.original.category}
      </div>
    ),
  },
  {
    accessorKey: "status",
    header: () => <div className="text-center">Status</div>,
    cell: ({ row }) => {
      const status = row.original.status;
      return (
        <div className="flex justify-center">
          <Badge
            variant="outline"
            className={`text-[11px] font-medium ${STATUS_STYLES[status]}`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[status]}`}
            />
            {status}
          </Badge>
        </div>
      );
    },
  },
];

// ──────────── Main Component ────────────

export function AssetsInventoryTable() {
  const [search, setSearch] = React.useState("");

  const filtered = React.useMemo(() => {
    if (!search.trim()) return DEMO_ASSETS;
    const q = search.toLowerCase();
    return DEMO_ASSETS.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.location.toLowerCase().includes(q) ||
        a.assignee.name.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.status.toLowerCase().includes(q)
    );
  }, [search]);

  const table = useDataTableInstance({
    data: filtered,
    columns,
    enableRowSelection: false,
    defaultPageSize: 10,
    getRowId: (row) => row.id,
  });

  return (
    <Card>
      {/* Header */}
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4 px-3">
        <div>
          <h3 className="text-base font-semibold">Inventory Management</h3>
          <p className="text-sm text-muted-foreground">
            Here&apos;s your asset inventory details
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search for inventory..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 h-8 w-[220px] text-sm"
            />
          </div>
          <Button variant="outline" size="sm" className="h-8 gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filter
          </Button>
        </div>
      </CardHeader>

      {/* Table */}
      <CardContent className="px-0 pt-0 [&_th]:text-center [&_td]:text-center">
        <DataTable table={table} columns={columns} />
        <div className="py-3">
          <DataTablePagination table={table} />
        </div>
      </CardContent>
    </Card>
  );
}
