/**
 * warehousemanager-dashboard-utils.ts
 *
 * Shared helpers for Warehouse Manager Dashboard.
 */

import type { StockItem } from "../types/warehousemanagerdashboard";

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
  total_qty: number;
  avail_qty: number;
};

/** Convert StockItem → FlatAssetRow */
export function flattenAssetRow(row: StockItem): FlatAssetRow {
  const a = row.inv_asset;
  return {
    id: row.id,
    name: a?.name ?? "—",
    serial_no: a?.serial_no ?? "—",
    current_status: row.current_status ?? "—",
    total_qty: a?.asset_quantity ?? 0,
    avail_qty: a?.available_quantity ?? 0,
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