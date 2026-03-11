// ============================================================================
// USER ACCESS PERMISSIONS
// ============================================================================

export interface UserAccessPermission {
    inventory_third_party_sync: boolean;
    [key: string]: any;
}

export interface UserAccessPermissionResponse {
    status: boolean;
    data: UserAccessPermission[];
    error: Record<string, any>;
}

// ============================================================================
// STOCK LOCATIONS (combo box)
// ============================================================================

export interface StockLocationItem {
    id: number;
    name: string;
}

export interface StockLocationResponse {
    status: boolean;
    data: [StockLocationItem[]];
    error: Record<string, any>;
}

// ============================================================================
// NESTED TYPES
// ============================================================================

export interface InvAssetTypeItem {
    id: number;
    name: string;
}

export interface ProductCatalogDetail {
    id: number;
    product_name: string;
}

export interface ChildStockAsset {
    serial_no: string;
    asset_quantity: number;
    current_status: string;
    req_full_name: string;
    asset_location: string;
    visit_id: string | number;
}

// ============================================================================
// INV ASSET DETAIL (nested inside StockItem)
// ============================================================================

export interface StockInvAssetDetail {
    id: number;
    parent_asset: number | null;
    parent_asset_detail: Record<string, any>;
    asset_code: string;
    name: string;
    description: string | null;
    inv_asset_type: InvAssetTypeItem[];
    tag: string | null;
    serial_no: string;
    make: string | null;
    model: string | null;
    manufacturer: string | null;
    purchase_cost: number | null;
    is_active: boolean;
    is_deleted: boolean;
    created_by: number | null;
    updated_by: number | null;
    asset_status: string;
    asset_location: string;
    checked_out_to: string;
    source: string;
    end_of_life: string | null;
    available_quantity: number;
    root_asset_type_name: string;
    asset_quantity: number;
    child_assets: ChildStockAsset[];
    product_catalog_details: ProductCatalogDetail;
}

// ============================================================================
// STOCK ITEM (top-level row from search API)
// ============================================================================

export interface StockItem {
    id: number;
    inv_asset: StockInvAssetDetail;
    current_status: string;
    checked_out_to: Record<string, any>;
    req_location: string;
    source: string;
}

/** StockItem augmented with table serial number */
export interface StockItemRow extends StockItem {
    srNo: number;
}

// ============================================================================
// SEARCH STOCK PAYLOAD & RESPONSE
// ============================================================================

export interface SearchStockPayload {
    search_text?: string;
    current_status?: string;
    location?: string | number;
}

export interface SearchStockResultPage {
    next: string | null;
    previous: string | null;
    count: number;
    total_pages: number;
    results: StockItem[];
}

export interface SearchStockResponse {
    status: boolean;
    data: [SearchStockResultPage];
    error: Record<string, any>;
}

// ============================================================================
// UPDATE STOCK STATUS
// ============================================================================

export interface UpdateStockStatusPayload {
    current_status: string;
    id: number;
}

export interface UpdateStockStatusResponse {
    status: boolean;
    data: StockItem[];
    error: Record<string, any>;
}

// ============================================================================
// ASSET ACTIVITIES
// ============================================================================

export interface ActivityDetail {
    inv_asset: string;
    moved_from: string;
    moved_to: string;
    deployed_to: string;
    location: string;
}

export interface ActivityItem {
    id: number;
    activity_name: string;
    activity_details: ActivityDetail;
    created_at: string;
}

export interface ActivityResponse {
    status: boolean;
    data: ActivityItem[];
    error: Record<string, any>;
}