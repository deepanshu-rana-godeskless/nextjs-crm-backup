/**
 * warehousemanager-dashboard-utils.ts
 *
 * Shared utilities, flatten helpers, and type-safe wrappers for the
 * Warehouse Manager Dashboard. Import from here instead of defining
 * these functions inline in individual drawer / table files.
 */

import type { StockItem } from "../types/warehousemanagerdashboard";

// ─────────────────────────────────────────────────────────────────────────────
// 1. GENERIC ASYNC HELPER
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Wraps a promise so it never throws — returns `fallback` on any error.
 * Use when fetching multiple independent endpoints in parallel and you
 * don't want one failure to abort the rest (e.g. Promise.all in section-cards).
 *
 * @example
 * const [a, b] = await Promise.all([
 *   safeFetch(getConsumableCounts(token, scope), null),
 *   safeFetch(getLocations(token, 1, scope), null),
 * ]);
 */
export async function safeFetch<T>(promise: Promise<T>, fallback: T): Promise<T> {
  try {
    return await promise;
  } catch {
    return fallback;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. COLOR / STYLE HELPERS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Returns a Tailwind text-color class based on how much stock is available
 * relative to total.
 *
 * - 0            → destructive (red)
 * - < 30 % total → amber warning
 * - ≥ 30 % total → green healthy
 *
 * Exported here as the single source of truth; re-exported from shared-drawer
 * for backwards compatibility.
 */
export const inStockClass = (available: number, total: number): string =>
  available === 0
    ? "text-destructive"
    : available < total * 0.3
    ? "text-amber-500"
    : "text-green-600";

// ─────────────────────────────────────────────────────────────────────────────
// 3. FLATTEN HELPERS  (StockItem → plain display objects)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Shape used by the Consumables / Non-Consumables drawers (StockDrawer).
 * Includes location, inventory type, and purchase cost.
 */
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

/**
 * Flattens a raw `StockItem` API response into a `FlatStockRow` suitable
 * for the Consumables / Non-Consumables drawer table.
 */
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

/**
 * Shape used by the Inventory Types drawer (CategoryAssets panel).
 * A lighter version of FlatStockRow — no location, inv_type, or cost.
 */
export type FlatAssetRow = {
  id: number | string;
  name: string;
  serial_no: string;
  current_status: string;
  total_qty: number;
  avail_qty: number;
};

/**
 * Flattens a raw `StockItem` API response into a `FlatAssetRow` suitable
 * for the CategoryAssets panel inside the Inventory Types drawer.
 */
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

/**
 * Shape used by the main Stock Table widget.
 * Sourced from the top-level `getStock` endpoint which returns a different
 * (flatter) shape than the per-type stock endpoints.
 */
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

/**
 * Flattens a raw `StockItem` API response into a `FlatStockTableRow` for the
 * drag-and-drop Stock Table component.
 *
 * Note: this endpoint returns top-level fields directly on `StockItem`
 * (serial_no, name, category, etc.) rather than nesting under `inv_asset`.
 */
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

// ─────────────────────────────────────────────────────────────────────────────
// 4. PAGINATION HELPERS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Calculates the 1-based display number for a row given the current page
 * and a fixed page size of 10 (matching the API default).
 *
 * @example
 * rowNumber(2, 3) // → 14  (page 2, 4th item, 0-indexed)
 */
export const rowNumber = (page: number, index: number, pageSize = 10): number =>
  (page - 1) * pageSize + index + 1;