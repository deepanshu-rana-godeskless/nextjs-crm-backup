"use client";

import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import Image from "next/image";
import { Search, SlidersHorizontal, Check, X as XIcon, ChevronDown, MapPin, Warehouse, Truck } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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

// ══════════════════════════════════════════════════════════════════
// Stock Replenishment
// ══════════════════════════════════════════════════════════════════

type ReplenishmentPriority = "High" | "Medium" | "Low";
type ReplenishmentAction = "pending" | "approved" | "rejected";

interface ReplenishmentRequest {
  id: string;
  requestId: string;
  requestedBy: string;
  itemName: string;
  quantityRequested: number;
  currentStock: number;
  priority: ReplenishmentPriority;
  requestDate: string;
  location: string;
  reason: string;
}

const PRIORITY_STYLES: Record<ReplenishmentPriority, string> = {
  High: "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-800",
  Medium:
    "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800",
  Low: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800",
};

const PRIORITY_DOT: Record<ReplenishmentPriority, string> = {
  High: "bg-red-500",
  Medium: "bg-amber-500",
  Low: "bg-emerald-500",
};

const DEMO_REPLENISHMENT: ReplenishmentRequest[] = [
  {
    id: "rep-1",
    requestId: "SR-1024",
    requestedBy: "Marcus Rivera",
    itemName: "Fiber Optic Splicer",
    quantityRequested: 12,
    currentStock: 2,
    priority: "High",
    requestDate: "Apr 5, 2026",
    location: "Phoenix Warehouse",
    reason: "Critical shortage — 3 jobs pending",
  },
  {
    id: "rep-2",
    requestId: "SR-1025",
    requestedBy: "Elena Vasquez",
    itemName: "Safety Harness Kit",
    quantityRequested: 25,
    currentStock: 8,
    priority: "High",
    requestDate: "Apr 4, 2026",
    location: "Tempe Storage Facility",
    reason: "Upcoming compliance audit requires full stock",
  },
  {
    id: "rep-3",
    requestId: "SR-1026",
    requestedBy: "James Whitfield",
    itemName: "Cable Tester Pro",
    quantityRequested: 6,
    currentStock: 4,
    priority: "Medium",
    requestDate: "Apr 3, 2026",
    location: "Mesa Distribution Center",
    reason: "Routine restock for Q2 field deployments",
  },
  {
    id: "rep-4",
    requestId: "SR-1027",
    requestedBy: "Aisha Patel",
    itemName: "PPE Helmet Batch",
    quantityRequested: 50,
    currentStock: 12,
    priority: "High",
    requestDate: "Apr 3, 2026",
    location: "Chandler Logistics Hub",
    reason: "New crew onboarding — 15 technicians starting",
  },
  {
    id: "rep-5",
    requestId: "SR-1028",
    requestedBy: "Derek Nolan",
    itemName: "Multimeter Fluke 87V",
    quantityRequested: 4,
    currentStock: 6,
    priority: "Low",
    requestDate: "Apr 2, 2026",
    location: "Scottsdale Field Hub",
    reason: "Buffer stock replenishment",
  },
  {
    id: "rep-6",
    requestId: "SR-1029",
    requestedBy: "Sofia Chen",
    itemName: "Thermal Camera TI-450",
    quantityRequested: 3,
    currentStock: 0,
    priority: "High",
    requestDate: "Apr 2, 2026",
    location: "Phoenix Warehouse",
    reason: "Zero stock — active inspection jobs blocked",
  },
  {
    id: "rep-7",
    requestId: "SR-1030",
    requestedBy: "Tyler Brooks",
    itemName: "Power Drill DeWalt 20V",
    quantityRequested: 8,
    currentStock: 5,
    priority: "Medium",
    requestDate: "Apr 1, 2026",
    location: "Mesa Distribution Center",
    reason: "Field team expansion in east valley",
  },
  {
    id: "rep-8",
    requestId: "SR-1031",
    requestedBy: "Priya Sharma",
    itemName: "Ladder Extension 28ft",
    quantityRequested: 4,
    currentStock: 3,
    priority: "Low",
    requestDate: "Mar 30, 2026",
    location: "Tempe Storage Facility",
    reason: "Preventive restocking",
  },
  {
    id: "rep-9",
    requestId: "SR-1032",
    requestedBy: "Marcus Rivera",
    itemName: "Diesel Generator 500kVA",
    quantityRequested: 2,
    currentStock: 0,
    priority: "High",
    requestDate: "Mar 29, 2026",
    location: "Chandler Logistics Hub",
    reason: "Emergency backup — zero units available",
  },
  {
    id: "rep-10",
    requestId: "SR-1033",
    requestedBy: "Elena Vasquez",
    itemName: "Utility Truck Brake Pads",
    quantityRequested: 20,
    currentStock: 14,
    priority: "Medium",
    requestDate: "Mar 28, 2026",
    location: "Scottsdale Field Hub",
    reason: "Scheduled fleet maintenance next week",
  },
];

const MAX_REJECT_REASON = 100;

function ReplenishmentActionCell({ requestId }: { requestId: string }) {
  const [action, setAction] = React.useState<ReplenishmentAction>("pending");
  const [rejectOpen, setRejectOpen] = React.useState(false);
  const [rejectReason, setRejectReason] = React.useState("");

  if (action !== "pending") {
    return (
      <div className="flex justify-center">
        <Badge
          variant="outline"
          className={
            action === "approved"
              ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800"
              : "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-800"
          }
        >
          {action === "approved" ? "Approved" : "Rejected"}
        </Badge>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-1.5">
      <Button
        variant="outline"
        size="sm"
        className="h-7 px-2.5 text-xs gap-1 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/40 cursor-pointer"
        onClick={() => setAction("approved")}
      >
        <Check className="w-3 h-3" />
        Approve
      </Button>

      <Popover open={rejectOpen} onOpenChange={setRejectOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="h-7 px-2.5 text-xs gap-1 text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40 cursor-pointer"
          >
            <XIcon className="w-3 h-3" />
            Reject
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-80 p-4">
          <div className="space-y-3">
            <div>
              <h4 className="text-sm font-semibold">Reject Replenishment Request</h4>
              <p className="text-xs text-muted-foreground mt-0.5">
                Provide a reason for rejecting {requestId}
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`reject-reason-${requestId}`} className="text-xs">
                Reason
              </Label>
              <Textarea
                id={`reject-reason-${requestId}`}
                placeholder="Enter reason for rejection..."
                value={rejectReason}
                onChange={(e) => {
                  if (e.target.value.length <= MAX_REJECT_REASON) {
                    setRejectReason(e.target.value);
                  }
                }}
                className="min-h-[72px] text-sm resize-none"
              />
              <p className="text-[11px] text-muted-foreground text-right tabular-nums">
                {rejectReason.length}/{MAX_REJECT_REASON} chars
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <Button
                variant="outline"
                size="sm"
                className="h-7 text-xs cursor-pointer"
                onClick={() => {
                  setRejectOpen(false);
                  setRejectReason("");
                }}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                className="h-7 text-xs cursor-pointer"
                disabled={rejectReason.trim().length === 0}
                onClick={() => {
                  setAction("rejected");
                  setRejectOpen(false);
                  setRejectReason("");
                }}
              >
                Confirm Reject
              </Button>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

const replenishmentColumns: ColumnDef<ReplenishmentRequest>[] = [
  {
    accessorKey: "requestId",
    header: () => <div className="text-center">Request ID</div>,
    cell: ({ row }) => (
      <div className="text-center text-sm font-medium tabular-nums">
        {row.original.requestId}
      </div>
    ),
    size: 90,
  },
  {
    accessorKey: "requestedBy",
    header: () => <div className="text-center">Requested By</div>,
    cell: ({ row }) => {
      const name = row.original.requestedBy;
      const initials = name
        .split(" ")
        .map((n) => n[0])
        .join("");
      return (
        <div className="flex items-center justify-center gap-2">
          <Avatar className="w-6 h-6">
            <AvatarFallback className="text-[10px]">{initials}</AvatarFallback>
          </Avatar>
          <span className="text-sm">{name}</span>
        </div>
      );
    },
  },
  {
    accessorKey: "itemName",
    header: () => <div className="text-center">Item Name</div>,
    cell: ({ row }) => (
      <div className="text-center text-sm font-medium max-w-[180px] mx-auto text-wrap break-words">
        {row.original.itemName}
      </div>
    ),
  },
  {
    accessorKey: "quantityRequested",
    header: () => <div className="text-center">Qty Requested</div>,
    cell: ({ row }) => (
      <div className="text-center text-sm tabular-nums">
        {row.original.quantityRequested}
      </div>
    ),
    size: 100,
  },
  {
    accessorKey: "currentStock",
    header: () => <div className="text-center">Current Stock</div>,
    cell: ({ row }) => {
      const { currentStock, quantityRequested } = row.original;
      const isLow = currentStock < quantityRequested * 0.5;
      return (
        <div
          className={`text-center text-sm tabular-nums font-medium ${isLow ? "text-red-600 dark:text-red-400" : ""}`}
        >
          {currentStock}
        </div>
      );
    },
    size: 100,
  },
  {
    accessorKey: "priority",
    header: () => <div className="text-center">Priority</div>,
    cell: ({ row }) => {
      const priority = row.original.priority;
      return (
        <div className="flex justify-center">
          <Badge
            variant="outline"
            className={`text-[11px] font-medium ${PRIORITY_STYLES[priority]}`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${PRIORITY_DOT[priority]}`}
            />
            {priority}
          </Badge>
        </div>
      );
    },
    size: 90,
  },
  {
    accessorKey: "requestDate",
    header: () => <div className="text-center">Request Date</div>,
    cell: ({ row }) => (
      <div className="text-center text-sm text-muted-foreground">
        {row.original.requestDate}
      </div>
    ),
    size: 110,
  },
  {
    accessorKey: "location",
    header: () => <div className="text-center">Location</div>,
    cell: ({ row }) => (
      <div className="text-center text-xs text-muted-foreground max-w-[160px] mx-auto text-wrap break-words">
        {row.original.location}
      </div>
    ),
  },
  {
    accessorKey: "reason",
    header: () => <div className="text-center">Reason</div>,
    cell: ({ row }) => (
      <div className="text-center text-xs text-muted-foreground max-w-[200px] mx-auto text-wrap break-words">
        {row.original.reason}
      </div>
    ),
  },
  {
    id: "action",
    header: () => <div className="text-center">Action</div>,
    cell: ({ row }) => (
      <ReplenishmentActionCell requestId={row.original.requestId} />
    ),
    size: 180,
  },
];

// ══════════════════════════════════════════════════════════════════
// Inventory by Location
// ══════════════════════════════════════════════════════════════════

type LocationType = "Warehouse" | "Storage" | "Vehicle";
type NestedItemStatus = "Idle" | "Deployed" | "Maintenance";

interface NestedInventoryItem {
  inventoryId: string;
  productName: string;
  category: "Hardware" | "Consumable";
  quantity?: number;
  serialNumber?: string;
  status: NestedItemStatus;
  aging: string;
  lastMovement: string;
}

interface LocationInventory {
  id: string;
  locationName: string;
  locationType: LocationType;
  city: string;
  state: string;
  hardwareCount: number;
  consumableCount: number;
  lowStockItems: number;
  lastUpdated: string;
  inventory: NestedInventoryItem[];
}

const LOCATION_TYPE_STYLES: Record<LocationType, string> = {
  Warehouse:
    "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-800",
  Storage:
    "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/40 dark:text-violet-400 dark:border-violet-800",
  Vehicle:
    "bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-950/40 dark:text-slate-400 dark:border-slate-800",
};

const LOCATION_TYPE_ICON: Record<LocationType, React.ReactNode> = {
  Warehouse: <Warehouse className="w-3 h-3" />,
  Storage: <MapPin className="w-3 h-3" />,
  Vehicle: <Truck className="w-3 h-3" />,
};

const NESTED_STATUS_STYLES: Record<NestedItemStatus, string> = {
  Idle: "bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-950/40 dark:text-slate-400 dark:border-slate-800",
  Deployed:
    "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800",
  Maintenance:
    "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800",
};

const NESTED_STATUS_DOT: Record<NestedItemStatus, string> = {
  Idle: "bg-slate-500",
  Deployed: "bg-emerald-500",
  Maintenance: "bg-amber-500",
};

const DEMO_LOCATION_INVENTORY: LocationInventory[] = [
  {
    id: "li-1",
    locationName: "Phoenix Warehouse",
    locationType: "Warehouse",
    city: "Phoenix",
    state: "AZ",
    hardwareCount: 42,
    consumableCount: 128,
    lowStockItems: 5,
    lastUpdated: "2h ago",
    inventory: [
      { inventoryId: "INV-1001", productName: "Fiber Optic Splicer", category: "Hardware", serialNumber: "FOS-AZ-4821", status: "Deployed", aging: "14 months", lastMovement: "Apr 3, 2026" },
      { inventoryId: "INV-1002", productName: "Thermal Camera TI-450", category: "Hardware", serialNumber: "TC-AZ-7712", status: "Idle", aging: "3 months", lastMovement: "Mar 28, 2026" },
      { inventoryId: "INV-1003", productName: "Safety Harness Kit", category: "Consumable", quantity: 45, status: "Idle", aging: "6 months", lastMovement: "Mar 15, 2026" },
      { inventoryId: "INV-1004", productName: "PPE Helmet Batch", category: "Consumable", quantity: 12, status: "Deployed", aging: "2 months", lastMovement: "Apr 5, 2026" },
      { inventoryId: "INV-1005", productName: "Cable Tester Pro", category: "Hardware", serialNumber: "CT-AZ-3309", status: "Maintenance", aging: "18 months", lastMovement: "Apr 1, 2026" },
    ],
  },
  {
    id: "li-2",
    locationName: "Mesa Distribution Center",
    locationType: "Warehouse",
    city: "Mesa",
    state: "AZ",
    hardwareCount: 28,
    consumableCount: 95,
    lowStockItems: 3,
    lastUpdated: "4h ago",
    inventory: [
      { inventoryId: "INV-2001", productName: "Power Drill DeWalt 20V", category: "Hardware", serialNumber: "PD-AZ-5510", status: "Idle", aging: "8 months", lastMovement: "Mar 20, 2026" },
      { inventoryId: "INV-2002", productName: "Multimeter Fluke 87V", category: "Hardware", serialNumber: "MF-AZ-2204", status: "Deployed", aging: "11 months", lastMovement: "Apr 2, 2026" },
      { inventoryId: "INV-2003", productName: "Utility Truck Brake Pads", category: "Consumable", quantity: 34, status: "Idle", aging: "1 month", lastMovement: "Apr 4, 2026" },
      { inventoryId: "INV-2004", productName: "Ladder Extension 28ft", category: "Hardware", serialNumber: "LE-AZ-8891", status: "Maintenance", aging: "22 months", lastMovement: "Mar 12, 2026" },
    ],
  },
  {
    id: "li-3",
    locationName: "Scottsdale Field Truck #9",
    locationType: "Vehicle",
    city: "Scottsdale",
    state: "AZ",
    hardwareCount: 8,
    consumableCount: 22,
    lowStockItems: 2,
    lastUpdated: "30m ago",
    inventory: [
      { inventoryId: "INV-3001", productName: "Cable Tester Pro", category: "Hardware", serialNumber: "CT-AZ-4417", status: "Deployed", aging: "5 months", lastMovement: "Apr 6, 2026" },
      { inventoryId: "INV-3002", productName: "PPE Helmet Batch", category: "Consumable", quantity: 6, status: "Deployed", aging: "1 month", lastMovement: "Apr 6, 2026" },
      { inventoryId: "INV-3003", productName: "Fiber Splice Connectors", category: "Consumable", quantity: 3, status: "Idle", aging: "2 months", lastMovement: "Mar 30, 2026" },
    ],
  },
  {
    id: "li-4",
    locationName: "Tempe Storage Facility",
    locationType: "Storage",
    city: "Tempe",
    state: "AZ",
    hardwareCount: 15,
    consumableCount: 64,
    lowStockItems: 1,
    lastUpdated: "1d ago",
    inventory: [
      { inventoryId: "INV-4001", productName: "Diesel Generator 500kVA", category: "Hardware", serialNumber: "DG-AZ-9023", status: "Idle", aging: "26 months", lastMovement: "Feb 18, 2026" },
      { inventoryId: "INV-4002", productName: "Safety Harness Kit", category: "Consumable", quantity: 18, status: "Idle", aging: "4 months", lastMovement: "Mar 10, 2026" },
      { inventoryId: "INV-4003", productName: "Thermal Camera TI-450", category: "Hardware", serialNumber: "TC-AZ-1150", status: "Maintenance", aging: "20 months", lastMovement: "Mar 22, 2026" },
    ],
  },
  {
    id: "li-5",
    locationName: "Chandler Logistics Hub",
    locationType: "Warehouse",
    city: "Chandler",
    state: "AZ",
    hardwareCount: 35,
    consumableCount: 110,
    lowStockItems: 7,
    lastUpdated: "6h ago",
    inventory: [
      { inventoryId: "INV-5001", productName: "Power Drill DeWalt 20V", category: "Hardware", serialNumber: "PD-AZ-6621", status: "Deployed", aging: "9 months", lastMovement: "Apr 4, 2026" },
      { inventoryId: "INV-5002", productName: "Multimeter Fluke 87V", category: "Hardware", serialNumber: "MF-AZ-7733", status: "Idle", aging: "3 months", lastMovement: "Mar 25, 2026" },
      { inventoryId: "INV-5003", productName: "PPE Helmet Batch", category: "Consumable", quantity: 8, status: "Maintenance", aging: "7 months", lastMovement: "Mar 18, 2026" },
      { inventoryId: "INV-5004", productName: "Diesel Generator 500kVA", category: "Hardware", serialNumber: "DG-AZ-1102", status: "Idle", aging: "30 months", lastMovement: "Jan 5, 2026" },
      { inventoryId: "INV-5005", productName: "Utility Truck Brake Pads", category: "Consumable", quantity: 5, status: "Idle", aging: "2 months", lastMovement: "Apr 1, 2026" },
    ],
  },
  {
    id: "li-6",
    locationName: "Gilbert Service Depot",
    locationType: "Storage",
    city: "Gilbert",
    state: "AZ",
    hardwareCount: 12,
    consumableCount: 48,
    lowStockItems: 0,
    lastUpdated: "3h ago",
    inventory: [
      { inventoryId: "INV-6001", productName: "Fiber Optic Splicer", category: "Hardware", serialNumber: "FOS-AZ-3302", status: "Idle", aging: "6 months", lastMovement: "Mar 15, 2026" },
      { inventoryId: "INV-6002", productName: "Cable Tester Pro", category: "Hardware", serialNumber: "CT-AZ-8804", status: "Deployed", aging: "12 months", lastMovement: "Apr 5, 2026" },
      { inventoryId: "INV-6003", productName: "Safety Harness Kit", category: "Consumable", quantity: 22, status: "Idle", aging: "5 months", lastMovement: "Mar 8, 2026" },
    ],
  },
  {
    id: "li-7",
    locationName: "Glendale Field Truck #14",
    locationType: "Vehicle",
    city: "Glendale",
    state: "AZ",
    hardwareCount: 5,
    consumableCount: 15,
    lowStockItems: 4,
    lastUpdated: "20m ago",
    inventory: [
      { inventoryId: "INV-7001", productName: "Multimeter Fluke 87V", category: "Hardware", serialNumber: "MF-AZ-1190", status: "Deployed", aging: "4 months", lastMovement: "Apr 6, 2026" },
      { inventoryId: "INV-7002", productName: "Fiber Splice Connectors", category: "Consumable", quantity: 2, status: "Deployed", aging: "1 month", lastMovement: "Apr 5, 2026" },
    ],
  },
  {
    id: "li-8",
    locationName: "Surprise Regional Depot",
    locationType: "Storage",
    city: "Surprise",
    state: "AZ",
    hardwareCount: 10,
    consumableCount: 38,
    lowStockItems: 2,
    lastUpdated: "8h ago",
    inventory: [
      { inventoryId: "INV-8001", productName: "Thermal Camera TI-450", category: "Hardware", serialNumber: "TC-AZ-5540", status: "Idle", aging: "15 months", lastMovement: "Feb 25, 2026" },
      { inventoryId: "INV-8002", productName: "Ladder Extension 28ft", category: "Hardware", serialNumber: "LE-AZ-4419", status: "Idle", aging: "10 months", lastMovement: "Mar 5, 2026" },
      { inventoryId: "INV-8003", productName: "PPE Helmet Batch", category: "Consumable", quantity: 15, status: "Idle", aging: "2 months", lastMovement: "Mar 28, 2026" },
      { inventoryId: "INV-8004", productName: "Power Drill DeWalt 20V", category: "Hardware", serialNumber: "PD-AZ-9903", status: "Maintenance", aging: "24 months", lastMovement: "Mar 1, 2026" },
    ],
  },
];

function InventoryByLocationTable({
  search,
  expandedLocationId,
}: {
  search: string;
  expandedLocationId?: string | null;
}) {
  const [expandedId, setExpandedId] = React.useState<string | null>(null);

  // Sync external expandedLocationId when it changes
  React.useEffect(() => {
    if (expandedLocationId) {
      setExpandedId(expandedLocationId);
    }
  }, [expandedLocationId]);

  const filtered = React.useMemo(() => {
    if (!search.trim()) return DEMO_LOCATION_INVENTORY;
    const q = search.toLowerCase();
    return DEMO_LOCATION_INVENTORY.filter(
      (loc) =>
        loc.locationName.toLowerCase().includes(q) ||
        loc.city.toLowerCase().includes(q) ||
        loc.locationType.toLowerCase().includes(q)
    );
  }, [search]);

  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="text-center">Location Name</TableHead>
          <TableHead className="text-center">City, State</TableHead>
          <TableHead className="text-center">Total Inventory</TableHead>
          <TableHead className="text-center">Hardware Count</TableHead>
          <TableHead className="text-center">Consumable Count</TableHead>
          <TableHead className="text-center">Low Stock Items</TableHead>
          <TableHead className="text-center">Last Updated</TableHead>
          <TableHead className="text-center w-[120px]">View Inventory</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {filtered.length === 0 ? (
          <TableRow>
            <TableCell colSpan={8} className="h-24 text-center text-sm text-muted-foreground">
              No locations found.
            </TableCell>
          </TableRow>
        ) : (
          filtered.map((loc) => {
            const isExpanded = expandedId === loc.id;
            return (
              <React.Fragment key={loc.id}>
                <TableRow
                  className={`transition-colors ${isExpanded ? "border-b-0 bg-muted/40" : ""}`}
                >
                  <TableCell className="text-center text-sm font-medium">
                    {loc.locationName}
                  </TableCell>
                  <TableCell className="text-center text-sm text-muted-foreground">
                    {loc.city}, {loc.state}
                  </TableCell>
                  <TableCell className="text-center text-sm tabular-nums font-medium">
                    {loc.hardwareCount + loc.consumableCount}
                  </TableCell>
                  <TableCell className="text-center text-sm tabular-nums">
                    {loc.hardwareCount}
                  </TableCell>
                  <TableCell className="text-center text-sm tabular-nums">
                    {loc.consumableCount}
                  </TableCell>
                  <TableCell className="text-center">
                    <span
                      className={`text-sm tabular-nums font-medium ${
                        loc.lowStockItems >= 5
                          ? "text-red-600 dark:text-red-400"
                          : loc.lowStockItems > 0
                            ? "text-amber-600 dark:text-amber-400"
                            : "text-emerald-600 dark:text-emerald-400"
                      }`}
                    >
                      {loc.lowStockItems}
                    </span>
                  </TableCell>
                  <TableCell className="text-center text-sm text-muted-foreground">
                    {loc.lastUpdated}
                  </TableCell>
                  <TableCell className="text-center">
                    <button
                      type="button"
                      className="inline-flex items-center justify-center cursor-pointer rounded-md p-1.5 hover:bg-muted transition-colors"
                      onClick={() => setExpandedId(isExpanded ? null : loc.id)}
                    >
                      <ChevronDown
                        className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`}
                      />
                    </button>
                  </TableCell>
                </TableRow>

                {/* Expanded nested table */}
                {isExpanded && (
                  <TableRow className="hover:bg-transparent bg-muted/20 dark:bg-muted/10">
                    <TableCell colSpan={8} className="p-0">
                      <div className="overflow-hidden animate-in slide-in-from-top-1 fade-in duration-200">
                        <div className="px-8 py-4">
                          <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">
                            Inventory at {loc.locationName}
                          </p>
                          <div className="rounded-md border overflow-hidden">
                            <Table>
                              <TableHeader>
                                <TableRow className="bg-muted/50 hover:bg-muted/50">
                                  <TableHead className="text-center text-xs">Inventory ID</TableHead>
                                  <TableHead className="text-center text-xs">Product Name</TableHead>
                                  <TableHead className="text-center text-xs">Category</TableHead>
                                  <TableHead className="text-center text-xs">Qty / Serial</TableHead>
                                  <TableHead className="text-center text-xs">Status</TableHead>
                                  <TableHead className="text-center text-xs">Aging</TableHead>
                                  <TableHead className="text-center text-xs">Last Movement</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {loc.inventory.map((item) => (
                                  <TableRow key={item.inventoryId} className="hover:bg-muted/30">
                                    <TableCell className="text-center text-xs tabular-nums font-medium">
                                      {item.inventoryId}
                                    </TableCell>
                                    <TableCell className="text-center text-xs font-medium">
                                      {item.productName}
                                    </TableCell>
                                    <TableCell className="text-center text-xs text-muted-foreground">
                                      {item.category}
                                    </TableCell>
                                    <TableCell className="text-center text-xs tabular-nums">
                                      {item.category === "Consumable"
                                        ? `${item.quantity}`
                                        : item.serialNumber}
                                    </TableCell>
                                    <TableCell className="text-center">
                                      <div className="flex justify-center">
                                        <Badge
                                          variant="outline"
                                          className={`text-[10px] font-medium ${NESTED_STATUS_STYLES[item.status]}`}
                                        >
                                          <span
                                            className={`w-1.5 h-1.5 rounded-full ${NESTED_STATUS_DOT[item.status]}`}
                                          />
                                          {item.status}
                                        </Badge>
                                      </div>
                                    </TableCell>
                                    <TableCell className="text-center text-xs text-muted-foreground">
                                      {item.aging}
                                    </TableCell>
                                    <TableCell className="text-center text-xs text-muted-foreground">
                                      {item.lastMovement}
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </div>
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </React.Fragment>
            );
          })
        )}
      </TableBody>
    </Table>
  );
}

// ──────────── Main Component ────────────

export interface AssetsInventoryTableHandle {
  navigateToLocation: (locationId: string) => void;
}

export const AssetsInventoryTable = React.forwardRef<AssetsInventoryTableHandle>(
  function AssetsInventoryTable(_props, ref) {
  const [search, setSearch] = React.useState("");
  const [activeTab, setActiveTab] = React.useState<"inventory" | "replenishment" | "byLocation">("inventory");
  const [expandedLocationId, setExpandedLocationId] = React.useState<string | null>(null);

  React.useImperativeHandle(ref, () => ({
    navigateToLocation(locationId: string) {
      setActiveTab("byLocation");
      setExpandedLocationId(locationId);
    },
  }));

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

  const filteredReplenishment = React.useMemo(() => {
    if (!search.trim()) return DEMO_REPLENISHMENT;
    const q = search.toLowerCase();
    return DEMO_REPLENISHMENT.filter(
      (r) =>
        r.itemName.toLowerCase().includes(q) ||
        r.requestedBy.toLowerCase().includes(q) ||
        r.location.toLowerCase().includes(q) ||
        r.requestId.toLowerCase().includes(q)
    );
  }, [search]);

  const table = useDataTableInstance({
    data: filtered,
    columns,
    enableRowSelection: false,
    defaultPageSize: 10,
    getRowId: (row) => row.id,
  });

  const replenishmentTable = useDataTableInstance({
    data: filteredReplenishment,
    columns: replenishmentColumns,
    enableRowSelection: false,
    defaultPageSize: 10,
    getRowId: (row) => row.id,
  });

  const currentTable = activeTab === "inventory" ? table : replenishmentTable;
  const currentColumns = activeTab === "inventory" ? columns : replenishmentColumns;

  return (
    <Card>
      {/* Header */}
      <CardHeader className="flex flex-col gap-3 space-y-0 pb-4 px-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="shrink-0">
          <h3 className="text-base font-semibold">Inventory Management</h3>
          <p className="text-sm text-muted-foreground">
            Here&apos;s your asset inventory details
          </p>
        </div>

        {/* Line Tabs */}
        <Tabs
          value={activeTab}
          onValueChange={(v) => {
            setActiveTab(v as "inventory" | "replenishment" | "byLocation");
            setSearch("");
          }}
        >
          <TabsList variant="line">
            <TabsTrigger value="inventory">Inventory Details</TabsTrigger>
            <TabsTrigger value="replenishment">
              Stock Replenishment Requests
              <Badge variant="outline" className="ml-1.5 text-[12px] px-1.5 py-0 h-5 font-semibold">
                {DEMO_REPLENISHMENT.length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="byLocation">
              Inventory by Location
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="flex items-center gap-2 shrink-0">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder={
                activeTab === "inventory"
                  ? "Search for inventory..."
                  : activeTab === "replenishment"
                    ? "Search requests..."
                    : "Search locations..."
              }
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 h-8 w-full sm:w-[220px] text-sm"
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
        {activeTab === "inventory" ? (
          <>
            <DataTable table={table} columns={columns} />
            <div className="py-3">
              <DataTablePagination table={table} />
            </div>
          </>
        ) : activeTab === "replenishment" ? (
          <>
            <DataTable table={replenishmentTable} columns={replenishmentColumns} />
            <div className="py-3">
              <DataTablePagination table={replenishmentTable} />
            </div>
          </>
        ) : (
          <InventoryByLocationTable search={search} expandedLocationId={expandedLocationId} />
        )}
      </CardContent>
    </Card>
  );
});
