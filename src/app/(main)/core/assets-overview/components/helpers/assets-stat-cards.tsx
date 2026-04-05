"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer } from "recharts";
import { TrendingDown, Boxes, Store, Handshake, MoreHorizontal, ArrowRight, X } from "lucide-react";
import { DateRange } from "react-day-picker";
import { differenceInDays } from "date-fns";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerClose,
  DrawerTitle,
} from "@/components/ui/drawer";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface StatCardData {
  id: number;
  title: string;
  metaDescription: string;
  icon: React.ReactNode;
  baseCount: number;
}

const STAT_CARDS_CONFIG: StatCardData[] = [
  {
    id: 1,
    title: "Total Active Assets",
    metaDescription: "Assets in the Field",
    icon: <Boxes className="w-5 h-5" />,
    baseCount: 2458,
  },
  {
    id: 2,
    title: "Total Idle Inventory",
    metaDescription: "Ready to Deploy",
    icon: <Store className="w-5 h-5" />,
    baseCount: 847,
  },
  {
    id: 3,
    title: "Low Stock Alert",
    metaDescription: "Low Inventory",
    icon: <TrendingDown className="w-5 h-5" />,
    baseCount: 156,
  },
  {
    id: 4,
    title: "Customers With Active Assets",
    metaDescription: "Active Accounts",
    icon: <Handshake className="w-5 h-5" />,
    baseCount: 742,
  },
];

interface AssetsStatCardsProps {
  activeTab: string;
  dateRange?: DateRange;
}

// Generate hardcoded counts based on tab and date range
function getAdjustedCount(
  baseCount: number,
  activeTab: string,
  dateRange?: DateRange
): number {
  let multiplier = 1;

  // Tab-based multiplier
  if (activeTab === "consumable") {
    multiplier = 0.6;
  } else if (activeTab === "hardware") {
    multiplier = 0.85;
  }

  // Date range based adjustment (fewer days = fewer items)
  let dateMultiplier = 1;
  if (dateRange?.from && dateRange?.to) {
    const days = differenceInDays(dateRange.to, dateRange.from);
    if (days <= 7) {
      dateMultiplier = 0.7;
    } else if (days <= 30) {
      dateMultiplier = 0.85;
    }
  }

  return Math.floor(baseCount * multiplier * dateMultiplier);
}

// Mock data for drawer tables
interface ActiveAssetRecord {
  assetId: string;
  productName: string;
  category: string;
  customerName: string;
  location: string;
  status: string;
  assignedDate: string;
  lastActivity: string;
  assignedTo: string;
  healthStatus: "Healthy" | "Warning" | "Critical";
}

interface IdleInventoryRecord {
  inventoryId: string;
  productName: string;
  category: string;
  availableQuantity?: number;
  serialNumber?: string;
  warehouseLocation: string;
  status: string;
  createdDate: string;
  aging: string;
}

interface LowStockRecord {
  productName: string;
  category: string;
  currentQuantity: number;
  thresholdLimit: number;
  shortage: number;
  warehouseLocation: string;
  usageRate: string;
  daysRemaining: number;
  status: "Critical" | "Warning";
}

interface CustomerAssetRecord {
  customerName: string;
  totalAssets: number;
  assetTypes: string;
  locations: number;
  primaryLocation: string;
  lastDeploymentDate: string;
  accountStatus: "Active" | "Inactive";
  healthIndicator: "Good" | "Attention needed";
}

// Active Assets Data
const ACTIVE_ASSETS_DATA: ActiveAssetRecord[] = [
  { assetId: "AA001", productName: "Dell Latitude 5440", category: "Hardware", customerName: "Acme Corp", location: "New York Office", status: "Active", assignedDate: "15 Mar 2026", lastActivity: "2 hours ago", assignedTo: "John Smith", healthStatus: "Healthy" },
  { assetId: "AA002", productName: "HP Printer LaserJet", category: "Hardware", customerName: "Miner Green", location: "Boston HQ", status: "Active", assignedDate: "20 Feb 2026", lastActivity: "12 days ago", assignedTo: "Sarah Johnson", healthStatus: "Warning" },
  { assetId: "AA003", productName: "Epson Projector", category: "Hardware", customerName: "TechVista Inc", location: "Conference Room A", status: "Active", assignedDate: "01 Jan 2026", lastActivity: "25 days ago", assignedTo: "Mike Chen", healthStatus: "Critical" },
  { assetId: "AA004", productName: "Cisco Router", category: "Hardware", customerName: "GreenField", location: "Server Room", status: "Active", assignedDate: "10 Mar 2026", lastActivity: "30 minutes ago", assignedTo: "Emma Davis", healthStatus: "Healthy" },
  { assetId: "AA005", productName: "Paper Rolls 80GSM", category: "Consumable", customerName: "Acme Corp", location: "Warehouse 1", status: "Active", assignedDate: "25 Feb 2026", lastActivity: "5 hours ago", assignedTo: "Tom Brown", healthStatus: "Healthy" },
  { assetId: "AA006", productName: "Printer Ink Cartridges", category: "Consumable", customerName: "Miner Green", location: "Office Supply", status: "Active", assignedDate: "01 Mar 2026", lastActivity: "3 days ago", assignedTo: "Lisa White", healthStatus: "Warning" },
  { assetId: "AA007", productName: "Lenovo ThinkPad X1", category: "Hardware", customerName: "Acme Corp", location: "Chicago Office", status: "Active", assignedDate: "10 Mar 2026", lastActivity: "1 day ago", assignedTo: "David Miller", healthStatus: "Healthy" },
  { assetId: "AA008", productName: "Canon Scanner", category: "Hardware", customerName: "GreenField", location: "Admin Desk", status: "Active", assignedDate: "18 Feb 2026", lastActivity: "8 days ago", assignedTo: "Sophia Lee", healthStatus: "Warning" },
  { assetId: "AA009", productName: "Ethernet Switch", category: "Hardware", customerName: "TechVista Inc", location: "Server Rack B", status: "Active", assignedDate: "05 Jan 2026", lastActivity: "20 days ago", assignedTo: "Kevin Wong", healthStatus: "Critical" },
  { assetId: "AA010", productName: "Mouse Devices", category: "Consumable", customerName: "Acme Corp", location: "Warehouse 2", status: "Active", assignedDate: "22 Mar 2026", lastActivity: "4 hours ago", assignedTo: "Rahul Verma", healthStatus: "Healthy" },
];

// Idle Inventory Data
const IDLE_INVENTORY_DATA: IdleInventoryRecord[] = [
{ inventoryId: "INV001", productName: "MacBook Pro 16", category: "Hardware", serialNumber: "SN12345678", warehouseLocation: "Dallas Central Warehouse (TX, USA)", status: "Idle", createdDate: "15 Nov 2025", aging: "142 days" },

{ inventoryId: "INV002", productName: "Microsoft Monitor 27", category: "Hardware", serialNumber: "SN87654321", warehouseLocation: "Newark Distribution Hub (NJ, USA)", status: "Idle", createdDate: "01 Dec 2025", aging: "126 days" },

{ inventoryId: "INV003", productName: "USB-C Cables", category: "Consumable", availableQuantity: 250, warehouseLocation: "Bangalore Storage Hub (KA, India)", status: "Idle", createdDate: "20 Dec 2025", aging: "107 days" },

{ inventoryId: "INV004", productName: "Logitech Keyboard", category: "Hardware", serialNumber: "SN11223344", warehouseLocation: "Phoenix Field Pickup Truck #AZ-214", status: "Idle", createdDate: "05 Jan 2026", aging: "91 days" },

{ inventoryId: "INV005", productName: "Monitor Stand", category: "Hardware", serialNumber: "SN55667788", warehouseLocation: "Mumbai Central Warehouse (MH, India)", status: "Idle", createdDate: "18 Jan 2026", aging: "78 days" },

{ inventoryId: "INV006", productName: "Dell Monitor 24", category: "Hardware", serialNumber: "SN99887766", warehouseLocation: "Chicago Logistics Hub (IL, USA)", status: "Idle", createdDate: "25 Jan 2026", aging: "70 days" },

{ inventoryId: "INV007", productName: "HDMI Cables", category: "Consumable", availableQuantity: 400, warehouseLocation: "Delhi NCR Storage Facility (India)", status: "Idle", createdDate: "10 Feb 2026", aging: "55 days" },

{ inventoryId: "INV008", productName: "Wireless Mouse", category: "Hardware", serialNumber: "SN44332211", warehouseLocation: "San Jose Service Van #CA-992", status: "Idle", createdDate: "05 Feb 2026", aging: "60 days" },

{ inventoryId: "INV009", productName: "Laptop Bags", category: "Consumable", availableQuantity: 120, warehouseLocation: "Hyderabad Transit Storage (TS, India)", status: "Idle", createdDate: "15 Mar 2026", aging: "20 days" },

{ inventoryId: "INV010", productName: "Docking Stations", category: "Hardware", serialNumber: "SN66778899", warehouseLocation: "Atlanta Mobile Pickup Unit #GA-551", status: "Idle", createdDate: "01 Mar 2026", aging: "35 days" },
];

// Low Stock Data
const LOW_STOCK_DATA: LowStockRecord[] = [
  { productName: "Printer Ink Cartridges", category: "Consumable", currentQuantity: 12, thresholdLimit: 50, shortage: 38, warehouseLocation: "Main Office", usageRate: "8 per day", daysRemaining: 1, status: "Critical" },
  { productName: "Paper Rolls 80GSM", category: "Consumable", currentQuantity: 35, thresholdLimit: 100, shortage: 65, warehouseLocation: "Warehouse 1", usageRate: "15 per day", daysRemaining: 2, status: "Critical" },
  { productName: "Batteries (AA)", category: "Consumable", currentQuantity: 48, thresholdLimit: 100, shortage: 52, warehouseLocation: "Storage B", usageRate: "20 per day", daysRemaining: 2, status: "Warning" },
  { productName: "USB Cables", category: "Consumable", currentQuantity: 75, thresholdLimit: 150, shortage: 75, warehouseLocation: "Storage A", usageRate: "12 per day", daysRemaining: 6, status: "Warning" },
  { productName: "Cleaning Supplies", category: "Consumable", currentQuantity: 20, thresholdLimit: 60, shortage: 40, warehouseLocation: "Maintenance", usageRate: "5 per day", daysRemaining: 4, status: "Critical" },
  { productName: "LAN Cables", category: "Consumable", currentQuantity: 18, thresholdLimit: 80, shortage: 62, warehouseLocation: "Warehouse B", usageRate: "10 per day", daysRemaining: 2, status: "Critical" },
  { productName: "Keyboard Covers", category: "Consumable", currentQuantity: 25, thresholdLimit: 70, shortage: 45, warehouseLocation: "Storage C", usageRate: "7 per day", daysRemaining: 3, status: "Warning" },
  { productName: "Cleaning Cloths", category: "Consumable", currentQuantity: 10, thresholdLimit: 50, shortage: 40, warehouseLocation: "Maintenance", usageRate: "6 per day", daysRemaining: 1, status: "Critical" },
  { productName: "USB Adapters", category: "Consumable", currentQuantity: 30, thresholdLimit: 90, shortage: 60, warehouseLocation: "Storage A", usageRate: "9 per day", daysRemaining: 3, status: "Warning" },
];

// Customer Asset Summary Data
const CUSTOMER_ASSETS_DATA: CustomerAssetRecord[] = [
  { customerName: "Acme Corp", totalAssets: 45, assetTypes: "24 Hardware, 21 Consumables", locations: 3, primaryLocation: "New York Office", lastDeploymentDate: "08 Apr 2026", accountStatus: "Active", healthIndicator: "Good" },
  { customerName: "Miner Green House", totalAssets: 28, assetTypes: "18 Hardware, 10 Consumables", locations: 2, primaryLocation: "Boston HQ", lastDeploymentDate: "05 Apr 2026", accountStatus: "Active", healthIndicator: "Attention needed" },
  { customerName: "TATA Ace Truck", totalAssets: 15, assetTypes: "12 Hardware, 3 Consumables", locations: 1, primaryLocation: "Industrial Park", lastDeploymentDate: "03 Apr 2026", accountStatus: "Active", healthIndicator: "Attention needed" },
  { customerName: "GreenField Warehouse", totalAssets: 62, assetTypes: "35 Hardware, 27 Consumables", locations: 4, primaryLocation: "Logistics Center", lastDeploymentDate: "04 Apr 2026", accountStatus: "Active", healthIndicator: "Good" },
  { customerName: "TechVista Solutions", totalAssets: 32, assetTypes: "28 Hardware, 4 Consumables", locations: 2, primaryLocation: "Tech Park", lastDeploymentDate: "02 Apr 2026", accountStatus: "Inactive", healthIndicator: "Attention needed" },
  { customerName: "Reliance Retail", totalAssets: 75, assetTypes: "50 Hardware, 25 Consumables", locations: 5, primaryLocation: "Mumbai HQ", lastDeploymentDate: "09 Apr 2026", accountStatus: "Active", healthIndicator: "Good" },
  { customerName: "Flipkart Warehouse", totalAssets: 54, assetTypes: "30 Hardware, 24 Consumables", locations: 3, primaryLocation: "Bangalore Hub", lastDeploymentDate: "07 Apr 2026", accountStatus: "Active", healthIndicator: "Attention needed" },
  { customerName: "Amazon Logistics", totalAssets: 88, assetTypes: "60 Hardware, 28 Consumables", locations: 6, primaryLocation: "Delhi NCR", lastDeploymentDate: "06 Apr 2026", accountStatus: "Active", healthIndicator: "Good" },
  { customerName: "Infosys Campus", totalAssets: 40, assetTypes: "35 Hardware, 5 Consumables", locations: 2, primaryLocation: "Pune Campus", lastDeploymentDate: "01 Apr 2026", accountStatus: "Inactive", healthIndicator: "Attention needed" },
];

// Chart data for each card - 4 bars with 1-2 filled
const getChartData = (cardId: number) => {
  const chartDataMap: Record<number, Array<{ name: string; value: number; isFilled?: boolean }>> = {
    1: [
      { name: "", value: 0, isFilled: false },
      { name: "", value: 45, isFilled: true },
      { name: "", value: 0, isFilled: false },
      { name: "", value: 50, isFilled: true },
    ],
    2: [
      { name: "", value: 0, isFilled: false },
      { name: "", value: 0, isFilled: false },
      { name: "", value: 38, isFilled: true },
      { name: "", value: 52, isFilled: true },
    ],
    3: [
      { name: "", value: 0, isFilled: false },
      { name: "", value: 0, isFilled: false },
      { name: "", value: 0, isFilled: false },
      { name: "", value: 41, isFilled: true },
    ],
    4: [
      { name: "", value: 35, isFilled: true },
      { name: "", value: 0, isFilled: false },
      { name: "", value: 48, isFilled: true },
      { name: "", value: 0, isFilled: false },
    ],
  };
  return chartDataMap[cardId] || chartDataMap[1];
};

function StatCard({
  cardData,
  activeTab,
  dateRange,
}: {
  cardData: StatCardData;
  activeTab: string;
  dateRange?: DateRange;
}) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const count = getAdjustedCount(cardData.baseCount, activeTab, dateRange);

  // Determine which table data to show based on card ID
  const getTableContent = () => {
    switch (cardData.id) {
      case 1:
        return { title: "Active Assets", data: ACTIVE_ASSETS_DATA, type: "activeAssets" };
      case 2:
        return { title: "Idle Inventory", data: IDLE_INVENTORY_DATA, type: "idleInventory" };
      case 3:
        return { title: "Low Stock Inventory", data: LOW_STOCK_DATA, type: "lowStock" };
      case 4:
        return { title: "Customer Assets Summary", data: CUSTOMER_ASSETS_DATA, type: "customerAssets" };
      default:
        return { title: "", data: [], type: "" };
    }
  };

  const tableContent = getTableContent();

  return (
    <>
      <Card className="flex flex-col gap-2 min-h-[70px] hover:shadow-md transition-shadow py-3 rounded-sm">
        {/* Header Row - Icon + Title + Ellipsis */}
        <CardHeader className="pb-1 pt-1 px-4 flex flex-row items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-muted rounded-lg p-1.5 text-muted-foreground">{cardData.icon}</div>
            <p className="text-sm font-semibold text-foreground">{cardData.title}</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0 hover:bg-muted"
          >
            <MoreHorizontal className="w-5 h-5 text-muted-foreground" />
          </Button>
        </CardHeader>

        <CardContent className="flex-1 px-4 py-1 grid grid-cols-2 gap-2">
          {/* Top-Left: Meta Description */}
          <p className="text-xs text-foreground col-span-1">{cardData.metaDescription}</p>

          {/* Top-Right: Bars (spans 2 rows) */}
          <div className="w-full h-full row-span-2 flex items-center justify-end">
            <div className="w-16 h-14">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={getChartData(cardData.id)}>
                  <XAxis dataKey="name" hide />
                  <YAxis hide />
                  <Bar
                    dataKey="value"
                    fill="#5D3FD3"
                    radius={[4, 4, 4, 4]}
                    isAnimationActive={false}
                    maxBarSize={6}
                    shape={(props: any) => {
                      const { fill, x, y, width, height, value, payload } = props;
                      const isFilled = payload?.isFilled ?? false;
                      const barFill = isFilled ? fill : "#e5e7eb";
                      
                      return (
                        <rect
                          x={x}
                          y={y}
                          width={width}
                          height={height}
                          fill={barFill}
                          rx={4}
                          ry={4}
                        />
                      );
                    }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Bottom-Left: Count */}
          <p className="text-3xl font-semibold text-foreground col-span-1 font-mono tabular-nums tracking-tight">{count}</p>

          {/* Separator spanning both columns */}
          <div className="col-span-2">
            <Separator className="my-1" />
          </div>

          {/* Bottom Row - View More + Arrow (Clickable) */}
          <button
            onClick={() => setIsDrawerOpen(true)}
            className="col-span-2 flex items-center justify-between hover:opacity-70 transition-opacity cursor-pointer"
          >
            <span className="text-xs font-semibold text-muted-foreground">
              View More
            </span>
            <ArrowRight className="w-4 h-4 text-muted-foreground rotate-[-45deg]" />
          </button>
        </CardContent>
      </Card>

      {/* Drawer for detailed view */}
      <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
        <DrawerContent className="bg-background border-t">
          <DrawerHeader className="flex items-center justify-between py-4 px-4">
            <DrawerTitle>{tableContent.title}</DrawerTitle>
          </DrawerHeader>

          {/* Dynamic Table in Drawer */}
          <div className="px-4 pb-6 max-h-[70vh] overflow-y-auto">
            <div className="rounded-lg border">
              <Table>
                {/* Active Assets Table */}
                {tableContent.type === "activeAssets" && (
                  <>
                    <TableHeader className="bg-muted/50">
                      <TableRow>
                        <TableHead className="h-10 text-xs font-semibold text-center">Asset ID</TableHead>
                        <TableHead className="h-10 text-xs font-semibold text-center">Product Name</TableHead>
                        <TableHead className="h-10 text-xs font-semibold text-center">Category</TableHead>
                        <TableHead className="h-10 text-xs font-semibold text-center">Customer</TableHead>
                        <TableHead className="h-10 text-xs font-semibold text-center">Location</TableHead>
                        <TableHead className="h-10 text-xs font-semibold text-center">Assigned To</TableHead>
                        <TableHead className="h-10 text-xs font-semibold text-center">Health</TableHead>
                        <TableHead className="h-10 text-xs font-semibold text-center">Last Activity</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(tableContent.data as ActiveAssetRecord[]).map((item) => (
                        <TableRow key={item.assetId} className="hover:bg-muted/50">
                          <TableCell className="text-xs py-2 font-mono text-center">{item.assetId}</TableCell>
                          <TableCell className="text-xs py-2 text-center">{item.productName}</TableCell>
                          <TableCell className="text-xs py-2 text-center">{item.category}</TableCell>
                          <TableCell className="text-xs py-2 text-center">{item.customerName}</TableCell>
                          <TableCell className="text-xs py-2 text-center">{item.location}</TableCell>
                          <TableCell className="text-xs py-2 text-center">{item.assignedTo}</TableCell>
                          <TableCell className="text-xs py-2 text-center">
                            <span className={`px-2 py-1 rounded-full text-[10px] font-semibold ${
                              item.healthStatus === "Healthy"
                                ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                                : item.healthStatus === "Warning"
                                ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                                : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                            }`}>
                              {item.healthStatus}
                            </span>
                          </TableCell>
                          <TableCell className="text-xs py-2 text-center text-muted-foreground">{item.lastActivity}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </>
                )}

                {/* Idle Inventory Table */}
                {tableContent.type === "idleInventory" && (
                  <>
                    <TableHeader className="bg-muted/50">
                      <TableRow>
                        <TableHead className="h-10 text-xs font-semibold text-center">Inventory ID</TableHead>
                        <TableHead className="h-10 text-xs font-semibold text-center">Product Name</TableHead>
                        <TableHead className="h-10 text-xs font-semibold text-center">Category</TableHead>
                        <TableHead className="h-10 text-xs font-semibold text-center">Serial / Quantity</TableHead>
                        <TableHead className="h-10 text-xs font-semibold text-center">Location</TableHead>
                        <TableHead className="h-10 text-xs font-semibold text-center">Created</TableHead>
                        <TableHead className="h-10 text-xs font-semibold text-center">Aging</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(tableContent.data as IdleInventoryRecord[]).map((item) => (
                        <TableRow key={item.inventoryId} className="hover:bg-muted/50">
                          <TableCell className="text-xs py-2 font-mono text-center">{item.inventoryId}</TableCell>
                          <TableCell className="text-xs py-2 text-center">{item.productName}</TableCell>
                          <TableCell className="text-xs py-2 text-center">{item.category}</TableCell>
                          <TableCell className="text-xs py-2 font-mono text-center">
                            {item.serialNumber || `Qty: ${item.availableQuantity}`}
                          </TableCell>
                          <TableCell className="text-xs py-2 text-center">{item.warehouseLocation}</TableCell>
                          <TableCell className="text-xs py-2 text-center">{item.createdDate}</TableCell>
                          <TableCell className="text-xs py-2 font-semibold text-center text-orange-600 dark:text-orange-400">
                            {item.aging}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </>
                )}

                {/* Low Stock Table */}
                {tableContent.type === "lowStock" && (
                  <>
                    <TableHeader className="bg-muted/50">
                      <TableRow>
                        <TableHead className="h-10 text-xs font-semibold text-center">Product Name</TableHead>
                        <TableHead className="h-10 text-xs font-semibold text-center">Current Qty</TableHead>
                        <TableHead className="h-10 text-xs font-semibold text-center">Threshold</TableHead>
                        <TableHead className="h-10 text-xs font-semibold text-center">Shortage</TableHead>
                        <TableHead className="h-10 text-xs font-semibold text-center">Usage Rate</TableHead>
                        <TableHead className="h-10 text-xs font-semibold text-center">Days Left</TableHead>
                        <TableHead className="h-10 text-xs font-semibold text-center">Status</TableHead>
                        <TableHead className="h-10 text-xs font-semibold text-center">Location</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(tableContent.data as LowStockRecord[]).map((item) => (
                        <TableRow key={item.productName} className="hover:bg-muted/50">
                          <TableCell className="text-xs py-2 font-semibold text-center">{item.productName}</TableCell>
                          <TableCell className="text-xs py-2 font-semibold text-center">{item.currentQuantity}</TableCell>
                          <TableCell className="text-xs py-2 text-center">{item.thresholdLimit}</TableCell>
                          <TableCell className="text-xs py-2 font-semibold text-center text-red-600 dark:text-red-400">
                            -{item.shortage}
                          </TableCell>
                          <TableCell className="text-xs py-2 text-center">{item.usageRate}</TableCell>
                          <TableCell className="text-xs py-2 text-center">
                            <span className={item.daysRemaining <= 2 ? "font-bold text-red-600 dark:text-red-400" : ""}>
                              {item.daysRemaining}d
                            </span>
                          </TableCell>
                          <TableCell className="text-xs py-2 text-center">
                            <span className={`px-2 py-1 rounded-full text-[10px] font-semibold ${
                              item.status === "Critical"
                                ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                                : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                            }`}>
                              {item.status}
                            </span>
                          </TableCell>
                          <TableCell className="text-xs py-2 text-center">{item.warehouseLocation}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </>
                )}

                {/* Customer Assets Table */}
                {tableContent.type === "customerAssets" && (
                  <>
                    <TableHeader className="bg-muted/50">
                      <TableRow>
                        <TableHead className="h-10 text-xs font-semibold text-center">Customer Name</TableHead>
                        <TableHead className="h-10 text-xs font-semibold text-center">Total Assets</TableHead>
                        <TableHead className="h-10 text-xs font-semibold text-center">Asset Types</TableHead>
                        <TableHead className="h-10 text-xs font-semibold text-center">Locations</TableHead>
                        <TableHead className="h-10 text-xs font-semibold text-center">Primary Location</TableHead>
                        <TableHead className="h-10 text-xs font-semibold text-center">Last Deployment</TableHead>
                        <TableHead className="h-10 text-xs font-semibold text-center">Account</TableHead>
                        <TableHead className="h-10 text-xs font-semibold text-center">Health</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(tableContent.data as CustomerAssetRecord[]).map((item) => (
                        <TableRow key={item.customerName} className="hover:bg-muted/50">
                          <TableCell className="text-xs py-2 font-semibold text-center">{item.customerName}</TableCell>
                          <TableCell className="text-xs py-2 font-bold text-center">{item.totalAssets}</TableCell>
                          <TableCell className="text-xs py-2 text-center">{item.assetTypes}</TableCell>
                          <TableCell className="text-xs py-2 text-center font-semibold">{item.locations}</TableCell>
                          <TableCell className="text-xs py-2 text-center">{item.primaryLocation}</TableCell>
                          <TableCell className="text-xs py-2 text-center text-muted-foreground">{item.lastDeploymentDate}</TableCell>
                          <TableCell className="text-xs py-2 text-center">
                            <span className={`px-2 py-1 rounded-full text-[10px] font-semibold ${
                              item.accountStatus === "Active"
                                ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                                : "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400"
                            }`}>
                              {item.accountStatus}
                            </span>
                          </TableCell>
                          <TableCell className="text-xs py-2 text-center">
                            <span className={`px-2 py-1 rounded-full text-[10px] font-semibold ${
                              item.healthIndicator === "Good"
                                ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                                : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                            }`}>
                              {item.healthIndicator}
                            </span>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </>
                )}
              </Table>
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}

export function AssetsStatCards({
  activeTab = "all",
  dateRange,
}: AssetsStatCardsProps) {
  return (
    <div className="grid grid-cols-2 gap-2 h-full">
      {STAT_CARDS_CONFIG.map((cardData) => (
        <StatCard
          key={cardData.id}
          cardData={cardData}
          activeTab={activeTab}
          dateRange={dateRange}
        />
      ))}
    </div>
  );
}