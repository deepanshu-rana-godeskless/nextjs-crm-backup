// ============================================================================
// USER ACCESS PERMISSIONS
// ============================================================================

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

// ============================================================================
// ASSET LOCATIONS (combo box)
// ============================================================================

export interface AssetLocationItem {
    id: number;
    name: string;
}

export interface AssetLocationResponse {
    status: boolean;
    data: [AssetLocationItem[]];
    error: Record<string, any>;
}

// ============================================================================
// INVENTORY ASSET TYPE (nested)
// ============================================================================

export interface InvAssetTypeItem {
    id: number;
    name: string;
}

// ============================================================================
// PRODUCT CATALOG DETAILS (nested)
// ============================================================================

export interface ProductCatalogDetail {
    id: number;
    product_name: string;
}

// ============================================================================
// CHILD ASSET (nested inside inv_asset)
// ============================================================================

export interface ChildAsset {
    serial_no: string;
    asset_quantity: number;
    current_status: string;
    req_full_name: string;
    asset_location: string;
    visit_id: string;
}

// ============================================================================
// INV ASSET DETAIL (nested object inside AssetStock)
// ============================================================================

export interface InvAssetDetail {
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
    product_catalog_details: ProductCatalogDetail;
}

// ============================================================================
// CHECKED OUT TO USER
// ============================================================================

export interface CheckedOutToUser {
    id: number;
    full_name: string;
}

// ============================================================================
// ASSET STOCK (top-level row from search API)
// ============================================================================

export interface AssetStock {
    id: number;
    inv_asset: InvAssetDetail;
    current_status: string;
    checked_out_to: CheckedOutToUser[];
    req_location: string;
    source: string;
    child_assets: ChildAsset[];
}

/** AssetStock augmented with table serial number */
export interface AssetStockRow extends AssetStock {
    srNo: number;
}

// ============================================================================
// SEARCH ASSETS PAYLOAD & RESPONSE
// ============================================================================

export interface SearchAssetPayload {
    search_text: string;
    current_status: string;
    location: string | number;
}

export interface SearchAssetResultPage {
    next: string | null;
    previous: string | null;
    count: number;
    total_pages: number;
    results: AssetStock[];
}

export interface SearchAssetResponse {
    status: boolean;
    data: [SearchAssetResultPage];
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
    data: AssetStock[];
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