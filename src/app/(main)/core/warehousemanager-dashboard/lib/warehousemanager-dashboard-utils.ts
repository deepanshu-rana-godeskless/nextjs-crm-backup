/**
 * warehousemanager-dashboard-utils.ts
 *
 * Shared helpers + constants for Warehouse Manager Dashboard.
 */

import type { StockItem } from "../types/warehousemanagerdashboard";
import { Layers, MapPin, Users, Box, Package, Boxes } from "lucide-react";

// ─────────────────────────────────────────────
// 1. GENERIC ASYNC HELPER
// ─────────────────────────────────────────────

/** Returns fallback instead of throwing on error */
export async function safeFetch<T>(promise: Promise<T>, fallback: T): Promise<T> {
  try {
    return await promise;
  } catch {
    return fallback;
  }
}

// ─────────────────────────────────────────────
// 2. COLOR HELPERS
// ─────────────────────────────────────────────

/** Returns text color class based on stock level */
export const inStockClass = (available: number, total: number): string =>
  available === 0
    ? "text-destructive"
    : available < total * 0.3
    ? "text-amber-500"
    : "text-green-600";

// ─────────────────────────────────────────────
// 3. FLATTEN HELPERS
// ─────────────────────────────────────────────

/** Row shape for Stock Drawer */
export type FlatStockRow = {
  id: number | string;
  name: string;
  serial_no: string;
  current_status: string;
  location: string;
  inv_type: string;
  total_qty: number;
  avail_qty: number;
  purchase_cost: number | null;
};

/** Convert StockItem → FlatStockRow */
export function flattenStockRow(row: StockItem): FlatStockRow {
  const a = row.inv_asset;
  return {
    id: row.id,
    name: a?.name ?? "—",
    serial_no: a?.serial_no ?? "—",
    current_status: row.current_status ?? "—",
    location: row.req_location ?? "—",
    inv_type: a?.inv_asset_type?.[0]?.name ?? "—",
    total_qty: a?.asset_quantity ?? 0,
    avail_qty: a?.available_quantity ?? 0,
    purchase_cost: a?.purchase_cost ?? null,
  };
}

/** Row shape for Inventory Types drawer */
export type FlatAssetRow = {
  id: number | string;
  name: string;
  serial_no: string;
  current_status: string;
  location: string;
  inv_type: string;
  total_qty: number;
  avail_qty: number;
  purchase_cost: number | null;
};

/** Convert StockItem → FlatAssetRow */
export function flattenAssetRow(row: StockItem): FlatAssetRow {
  const a = row.inv_asset;

  return {
    id: row.id,
    name: a?.name ?? "—",
    serial_no: a?.serial_no ?? "—",
    current_status: row.current_status ?? "—",
    location: row.req_location ?? "—",
    inv_type: a?.inv_asset_type?.[0]?.name ?? "—",
    total_qty: a?.asset_quantity ?? 0,
    avail_qty: a?.available_quantity ?? 0,
    purchase_cost: a?.purchase_cost ?? null,
  };
}

/** Row shape for main Stock Table */
export type FlatStockTableRow = {
  id: number | string;
  serial_no: string;
  name: string;
  asset_code: string;
  inventory_type: string;
  total_qty: number;
  in_stock: number;
  location: string;
};

/** Convert StockItem → FlatStockTableRow */
export function flattenStockTableRow(item: StockItem): FlatStockTableRow {
  return {
    id: item.id,
    serial_no: item.serial_no ?? "—",
    name: item.name ?? "—",
    asset_code: item.asset_code ?? "—",
    inventory_type: item.category ?? "—",
    total_qty: item.total ?? 0,
    in_stock: item.in_stock ?? 0,
    location: item.location ?? "—",
  };
}

// ─────────────────────────────────────────────
// 4. PAGINATION
// ─────────────────────────────────────────────

/** Returns 1-based row number */
export const rowNumber = (page: number, index: number, pageSize = 10): number =>
  (page - 1) * pageSize + index + 1;

// ─────────────────────────────────────────────
// 5. STOCK FILTER CONSTANTS
// ─────────────────────────────────────────────

export const STOCK_FILTER_EMPTY = {
  search_text: "",
  assetStatus: "",
  location: "",
} as const;

export const ASSET_STATUS_LIST = [
  "Idle",
  "Ready to Deploy",
  "Checked-in",
  "Faulty",
  "End of Life",
  "In Transit",
  "In-repair",
] as const;

export type AssetStatus = (typeof ASSET_STATUS_LIST)[number];

// ─────────────────────────────────────────────
// 6. INVENTORY SECTION CARD CONSTANTS
// ─────────────────────────────────────────────

export type InventoryCardKey =
  | "inventoryTypes"
  | "consumables"
  | "nonConsumables"
  | "locations"
  | "fieldAgents";

export type DrawerKey = InventoryCardKey | null;

export type InventoryCounts = Record<InventoryCardKey, number>;

export const INVENTORY_COUNTS_EMPTY: InventoryCounts = {
  inventoryTypes: 0,
  consumables: 0,
  nonConsumables: 0,
  locations: 0,
  fieldAgents: 0,
};

export const INVENTORY_CARDS: {
  key: InventoryCardKey;
  label: string;
  subtitle: string;
  tooltip: string;
  clickable: boolean;
  icon: React.ElementType;
  iconBg: string;
  iconColor: string;
}[] = [
  {
    key: "inventoryTypes",
    label: "Inventory Types",
    subtitle: "All Inventory types",
    tooltip: "Click to view all inventory types",
    clickable: true,
    icon: Box,
    iconBg: "bg-primary/10",
    iconColor: "text-primary",
  },
  {
    key: "consumables",
    label: "Consumables",
    subtitle: "Consumable units in stock",
    tooltip: "Click to view consumable stock",
    clickable: true,
    icon: Boxes,
    iconBg: "bg-primary/10",
    iconColor: "text-primary",
  },
  {
    key: "nonConsumables",
    label: "Non-Consumables",
    subtitle: "Non consumable units in stock",
    tooltip: "Click to view non-consumable stock",
    clickable: true,
    icon: Boxes,
    iconBg: "bg-primary/10",
    iconColor: "text-primary",
  },
  {
    key: "locations",
    label: "Locations",
    subtitle: "Warehouse locations",
    tooltip: "Total warehouse locations",
    clickable: false,
    icon: MapPin,
    iconBg: "bg-muted",
    iconColor: "text-muted-foreground",
  },
  {
    key: "fieldAgents",
    label: "Field Agents",
    subtitle: "Agents with assigned stock",
    tooltip: "Click to view field agents and their stock",
    clickable: true,
    icon: Users,
    iconBg: "bg-primary/10",
    iconColor: "text-primary",
  },
];