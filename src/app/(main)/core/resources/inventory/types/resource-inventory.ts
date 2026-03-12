/**
 * Types for the Resource Inventory module
 */

// =========================================================================
// USER ACCESS PERMISSIONS
// =========================================================================

export interface UserAccessPermission {
    is_asset_allowed: boolean;
    is_user_allowed: boolean;
    is_requestor_allowed: boolean;
    is_ticket_allowed: boolean;
    is_roles_allowed: boolean;
    is_groups_allowed: boolean;
    is_dispatcher_allowed: boolean;
    is_skill_show: boolean;
    is_ticket_type_show: boolean;
    is_customer_trail_expired: boolean;
    parts_activity: boolean;
    preferred_time_limit: number;
    godeskless_tracking: boolean;
    godeskless_calendar: boolean;
    nearassetchecked: boolean;
    recurringvisitenabled: boolean;
    recurring_visit_days: number;
    customer_sms_chat: boolean;
    customer_whatsapp_chat: boolean;
    whatsapp_from_number: string;
    sms_from_number: string;
    cust_using_snaphelp_app: boolean;
    is_cutomer_chat_enabled: boolean;
    show_location_fields: boolean;
    max_visit_interval_limit: number;
    show_schedule_visit: boolean;
    snaphelp_onepage_webapp: boolean;
    auto_schedule: Record<string, any>;
    service_catalog_manual_flow: boolean;
    fr_base_location: boolean;
    is_dedicated_field_agent: boolean;
    visit_time_interval: number;
    inventory_third_party_sync: boolean;
    rating_limit: number;
    requesters_sync: boolean;
}

export interface UserAccessPermissionResponse {
    status: boolean;
    data: UserAccessPermission[];
    error: Record<string, any>;
}

// =========================================================================
// INVENTORY RESOURCE TYPES (Header combo box)
// =========================================================================

export interface InvResourceTypeItem {
    id: number;
    name: string;
    description: string;
    resource_type: string;
    created_at: string;
    updated_at: string;
    is_deleted: boolean;
    source: string;
    created_by: number;
    updated_by: number;
}

export interface InvResourceTypeResponse {
    status: boolean;
    data: InvResourceTypeItem[][];
    error: Record<string, any>;
}

// =========================================================================
// RESOURCE LIST (Add + Transfer dialog combo boxes)
// =========================================================================

export interface ResourceListItem {
    id: number;
    name: string;
}

export interface ResourceListResponse {
    status: boolean;
    data: ResourceListItem[][];
    error: Record<string, any>;
}

// =========================================================================
// RESOURCE INVENTORY PRODUCTS (Add dialog product table)
// =========================================================================

export interface ProductItem {
    product_id: number;
    product_name: string;
    asset_type_id: number;
    asset_type_name: string;
    is_inv_transfer: boolean;
}

export interface ProductResponseData {
    next: string | null;
    previous: string | null;
    count: number;
    total_pages: number;
    results: ProductItem[];
}

export interface ProductResponse {
    status: boolean;
    data: ProductResponseData[];
    error: Record<string, any>;
}

// =========================================================================
// RESOURCE PRODUCT ASSETS (Expandable sub-table in Add dialog)
// =========================================================================

export interface InvAssetTypeEntry {
    id: number;
    name: string;
}

export interface ProductCatalogDetail {
    id: number;
    product_name: string;
}

export interface ProductAssetItem {
    id: number;
    parent_asset: number | null;
    parent_asset_detail: Record<string, any>;
    asset_code: string;
    name: string;
    description: string | null;
    inv_asset_type: InvAssetTypeEntry[];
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
    child_assets: any[];
    product_catalog_details: ProductCatalogDetail;
}

export interface ProductAssetResponseData {
    next: string | null;
    previous: string | null;
    count: number;
    total_pages: number;
    results: ProductAssetItem[];
}

export interface ProductAssetResponse {
    status: boolean;
    data: ProductAssetResponseData[];
    error: Record<string, any>;
}

// =========================================================================
// ASSET ALLOCATION (Add + Transfer — POST payload/response)
// =========================================================================

export interface AssetAllocationPayload {
    resource_id: number;
    asset_list: number[];
}

export interface AssetAllocationResponse {
    status: boolean;
    data: { success: boolean }[];
    error: Record<string, any>;
}

// =========================================================================
// SEARCH RESOURCE INVENTORY (Main data table)
// =========================================================================

export interface ResourceDetailInfo {
    id: number;
    resource_id: string;
    resource_name: string;
    resource_type: string;
    resource_location: string;
}

export interface AssetListEntry {
    id: number;
    name: string;
}

export interface ResourceInventoryItem {
    id: number;
    asset_code: string;
    resource_details: ResourceDetailInfo;
    field_resource: string;
    asset_list: AssetListEntry[];
    quantity: number;
    source: string;
}

export interface ResourceInventoryResponseData {
    next: string | null;
    previous: string | null;
    count: number;
    total_pages: number;
    results: ResourceInventoryItem[];
}

export interface ResourceInventoryResponse {
    status: boolean;
    data: ResourceInventoryResponseData[];
    error: Record<string, any>;
}

export interface SearchResourceInventoryPayload {
    search_text?: string;
    resource_type?: string;
}

// =========================================================================
// TRANSFER ASSETS (Transfer dialog — GET asset list)
// =========================================================================

export interface TransferAssetItem {
    id: number;
    parent_asset: number | null;
    parent_asset_detail: Record<string, any>;
    asset_code: string;
    name: string;
    description: string | null;
    inv_asset_type: InvAssetTypeEntry[];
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
    child_assets: any[];
    product_catalog_details: ProductCatalogDetail;
    is_inv_transfer_check: boolean;
}

export interface TransferAssetResponse {
    status: boolean;
    data: TransferAssetItem[];
    error: Record<string, any>;
}