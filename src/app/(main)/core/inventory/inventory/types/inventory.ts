/**
 * Types for the Inventory module
 */

// =========================================================================
// USER ACCESS PERMISSIONS (from /api/admin/user_access_permission/v2/)
// =========================================================================

export interface UserAccessPermissionsData {
    is_asset_allowed?: boolean;
    is_user_allowed?: boolean;
    is_requestor_allowed?: boolean;
    is_ticket_allowed?: boolean;
    is_roles_allowed?: boolean;
    is_groups_allowed?: boolean;
    is_dispatcher_allowed?: boolean;
    is_skill_show?: boolean;
    is_ticket_type_show?: boolean;
    is_customer_trail_expired?: boolean;
    parts_activity?: boolean;
    preferred_time_limit?: number;
    godeskless_tracking?: boolean;
    godeskless_calendar?: boolean;
    nearassetchecked?: boolean;
    recurringvisitenabled?: boolean;
    recurring_visit_days?: number;
    customer_sms_chat?: boolean;
    customer_whatsapp_chat?: boolean;
    whatsapp_from_number?: string;
    sms_from_number?: string;
    cust_using_snaphelp_app?: boolean;
    is_cutomer_chat_enabled?: boolean;
    show_location_fields?: boolean;
    max_visit_interval_limit?: number;
    show_schedule_visit?: boolean;
    snaphelp_onepage_webapp?: boolean;
    auto_schedule?: Record<string, any>;
    service_catalog_manual_flow?: boolean;
    fr_base_location?: boolean;
    is_dedicated_field_agent?: boolean;
    visit_time_interval?: number;
    inventory_third_party_sync: boolean;
    rating_limit?: number;
    requesters_sync?: boolean;
}

export interface UserAccessPermissionsResponse {
    status: boolean;
    data: UserAccessPermissionsData[];
    error: Record<string, any>;
}

// =========================================================================
// INVENTORY ASSET TYPE (from /api/admin/all_inv_asset_type/)
// =========================================================================

export interface InvAssetType {
    id: number;
    root_asset_type_name: string;
    name: string;
    description: string | null;
    is_deleted: boolean;
    created_at: string;
    updated_at: string;
    source: string;
    fw_asset_type_id: number | null;
    created_by: number;
    updated_by: number;
    fw_parent_asset_type: number | null;
    anchestor_id: number;
}

export interface AllInvAssetTypeResponse {
    status: boolean;
    data: InvAssetType[][];
    error: Record<string, any>;
}

// =========================================================================
// REQUESTOR LOCATION LIST (from /api/requestor/location/list/)
// =========================================================================

export interface RequestorLocation {
    user_id: number;
    user__full_name: string;
    location_id: number;
    location__name: string;
    user_location: string;
}

export interface RequestorLocationListResponse {
    status: boolean;
    data: { result: RequestorLocation[] }[];
    error: Record<string, any>;
}

// =========================================================================
// ASSET LOCATIONS (from /api/inventory/asset/location/?tab=inventory)
// =========================================================================

export interface AssetLocation {
    id: number;
    name: string;
}

export interface AssetLocationResponse {
    status: boolean;
    data: AssetLocation[][];
    error: Record<string, any>;
}

// =========================================================================
// ALL LOCATIONS OPTIMISED (from /api/admin/all_location/optimised/)
// =========================================================================

export interface OptimisedLocation {
    id: number;
    name: string;
}

export interface AllLocationsOptimisedResponse {
    status: boolean;
    data: OptimisedLocation[][];
    error: Record<string, any>;
}

// =========================================================================
// INVENTORY LIST (from /api/inventory/asset/?pagination=True&page=)
// =========================================================================

export interface InvAssetTypeInfo {
    id: number;
    name: string;
}

export interface ProductCatalogDetails {
    id: number;
    product_name: string;
}

export interface ChildAsset {
    serial_no: string;
    asset_quantity: number;
    current_status: string;
    asset_location: string;
    visit_id: string | number;
    req_full_name: string;
}

export interface InventoryItem {
    id: number;
    parent_asset: number | null;
    parent_asset_detail: Record<string, any>;
    asset_code: string;
    name: string;
    description: string | null;
    inv_asset_type: InvAssetTypeInfo[];
    tag: string | null;
    serial_no: string;
    make: string | null;
    model: string | null;
    manufacturer: string | null;
    purchase_cost: number | null;
    is_active: boolean;
    is_deleted: boolean;
    created_by: number;
    updated_by: number;
    asset_status: string;
    asset_location: string;
    checked_out_to: string;
    source: string;
    end_of_life: string | null;
    available_quantity: number;
    root_asset_type_name: string;
    asset_quantity: number;
    child_assets: ChildAsset[];
    product_catalog_details: ProductCatalogDetails;
}

export interface InventoryListData {
    next: string | null;
    previous: string | null;
    count: number;
    total_pages: number;
    results: InventoryItem[];
}

export interface InventoryListResponse {
    status: boolean;
    data: InventoryListData[];
    error: Record<string, any>;
}

export interface InventoryItemRow extends InventoryItem {
    srNo: number;
}

// =========================================================================
// INVENTORY LIST FILTER PARAMS
// =========================================================================

export interface InventoryFilterParams {
    search_text?: string;
    asset_type?: number;
    checked_out_to?: number;
    location?: number;
}

// =========================================================================
// PRODUCT CATALOG BY INV TYPE (POST /api/godeskless/inventory/inv-type-product-catalog/)
// =========================================================================

export interface ProductCatalogByType {
    id: number;
    product_name: string;
    fs_product_catalog_id: number | null;
    asset_type_name: string;
}

export interface ProductCatalogByTypeResponse {
    status: boolean;
    data: ProductCatalogByType[][];
    error: Record<string, any>;
}

// =========================================================================
// CREATE INVENTORY (POST /api/inventory/asset/)
// =========================================================================

export interface CreateInventoryPayload {
    name: string;
    asset_code: string;
    serial_no: string;
    description?: string;
    invasset_type: number;
    model?: string;
    make?: string;
    purchase_cost?: number;
    manufacturer?: string;
    gd_product_catalog_id: number;
    asset_quantity?: number | string;
    checked_out_to?: number;
    location_id?: number;
}

export interface CreateInventoryResponse {
    status: boolean;
    data: InventoryItem[];
    error: Record<string, any>;
}

// =========================================================================
// UPDATE INVENTORY (PUT /api/inventory/asset/{id}/)
// =========================================================================

export interface UpdateInventoryPayload {
    id: number;
    name: string;
    asset_code: string;
    serial_no: string;
    description?: string | null;
    invasset_type: number;
    model?: string | null;
    make?: string | null;
    purchase_cost?: number | null;
    manufacturer?: string | null;
    gd_product_catalog_id: number;
    asset_quantity?: number | string;
    tag?: string | null;
}

export interface UpdateInventoryResponse {
    status: boolean;
    data: InventoryItem[];
    error: Record<string, any>;
}

// =========================================================================
// BULK UPLOAD INVENTORY (POST /api/inventory/asset/bulk_upload/)
// =========================================================================

export interface BulkUploadInventoryResponse {
    result: boolean;
    error_data: {
        msg: string;
        success_code: number;
    };
}

// =========================================================================
// SYNC ASSETS (GET /api/get/assets/sync/)
// =========================================================================

export interface SyncAssetsResponseData {
    msg: string;
    success_code: number;
}

export interface SyncAssetsResponse {
    status: boolean;
    data: SyncAssetsResponseData[];
    error: Record<string, any>;
}