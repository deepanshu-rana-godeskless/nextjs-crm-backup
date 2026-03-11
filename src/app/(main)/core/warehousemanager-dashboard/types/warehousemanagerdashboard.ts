export type Scope = "my" | "all";

// ── Response shapes ────────────────────────────────────────────────────────────

export interface ConsumableCountData {
  consumable_total_in_stock: number;
  non_consumable_count: number;
}

export interface WarehouseLocationItem {
  resource_id: string;
  name: string;
  location: {
    name: string;
    line1: string;
    city: string;
    state: string;
    country: string;
    zipcode: string;
  };
}

export interface LocationResponse {
  results: WarehouseLocationItem[];
  count: number;
  total_pages: number;
}

export interface CategoryItem {
  description: string;
  category_id: string;
  category: string;
  total: number;
  in_stock: number;
}

export interface CategoryResponse {
  results: CategoryItem[];
  count: number;
  total_pages: number;
}

export interface AssetStockItem {
  visit_id?: number;
  asset_name: string;
  asset_serial_no: string;
  asset_code?: string;
  asset_type: string;
  asset_status: string;
  quantity?: number;
}

export interface FieldAgentItem {
  id?: string;
  fr_id?: number;
  fr_name: string;
  fr_email?: string;
  fr_role?: string;
  fr_source?: string;
  fr_location?: string;
  assets: AssetStockItem[];
}

export interface FieldAgentResponse {
  results: FieldAgentItem[];
  count: number;
  total_pages: number;
}

// ── Nested inv_asset shape (from full stock list API) ─────────────────────────

export interface InvAssetType {
  name: string;
}

export interface InvAsset {
  name: string;
  serial_no: string;
  root_asset_type_name: "Consumable" | "Non-Consumable";
  inv_asset_type: InvAssetType[];
  asset_quantity: number;
  available_quantity: number;
  purchase_cost?: number | null;
}

// ── StockItem — supports both flat (dashboard) and nested (stock list) shapes ──

export interface StockItem {
  id: string;
  // Flat fields (dashboard API)
  serial_no: string;
  name: string;
  asset_code: string;
  category: string;
  total: number;
  in_stock: number;
  location: string;
  root_asset_type_name: "Consumable" | "Non-Consumable";
  // Extended fields (stock list API)
  inv_asset?: InvAsset;
  current_status?: string;
  req_location?: string;
  source?: string;
}

export interface StockResponse {
  results: StockItem[];
  count: number;
  total_pages: number;
}

export type StockFilterValues = {
  search_text: string;
  assetStatus: string;
  location: string | number;
};