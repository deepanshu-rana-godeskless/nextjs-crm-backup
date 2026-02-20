/**
 * Types for the Product Catalog module
 */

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
// PRODUCT CATALOG LIST (from /api/inventory/product/details/?page=)
// =========================================================================

export interface ProductCatalogItem {
    id: number;
    product_name: string;
    inv_asset_type__name: string;
    fs_product_catalog_id: number | null;
    inv_asset_type_id: number;
    description: string;
    is_asset_available: boolean;
}

export interface ProductCatalogListData {
    next: string | null;
    previous: string | null;
    count: number;
    total_pages: number;
    results: ProductCatalogItem[];
}

export interface ProductCatalogListResponse {
    status: boolean;
    data: ProductCatalogListData[];
    error: Record<string, any>;
}

export interface ProductCatalogRow extends ProductCatalogItem {
    srNo: number;
}

// =========================================================================
// PRODUCT CATALOG MUTATIONS (POST /api/godeskless/inventory/product-catalog/)
// =========================================================================

export interface CreateProductCatalogPayload {
    operation_type: "create";
    product_name: string;
    product_description: string;
    product_inv_asset_type_id: number;
}

export interface UpdateProductCatalogPayload {
    operation_type: "update";
    product_catalog_id: number;
    product_name: string;
    product_description?: string;
    product_inv_asset_type_id: number;
}

export interface DeleteProductCatalogPayload {
    operation_type: "delete";
    product_catalog_id: number;
}

export type ProductCatalogMutationPayload =
    | CreateProductCatalogPayload
    | UpdateProductCatalogPayload
    | DeleteProductCatalogPayload;

export interface ProductCatalogCreateResponseData {
    product_name: string;
    description: string;
    inv_asset_type_id: number;
    inv_asset_type__name: string;
    id: number;
}

export interface ProductCatalogMutationMessageData {
    msg: string;
    success_code: number;
}

export interface ProductCatalogMutationResponse {
    status: boolean;
    data: (ProductCatalogCreateResponseData | ProductCatalogMutationMessageData)[];
    error: Record<string, any>;
}

// =========================================================================
// PRODUCT ASSET DETAILS (POST /api/inventory/product-asset/details/?page=)
// =========================================================================

export interface ChildAsset {
    serial_no: string;
    asset_quantity: number;
    current_status: string;
    asset_location: string;
    visit_id: string | number;
    req_full_name: string;
}

export interface InvAssetTypeInfo {
    id: number;
    name: string;
}

export interface ProductCatalogDetailInfo {
    id: number;
    product_name: string;
}

export interface ProductAssetDetail {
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
    product_catalog_details: ProductCatalogDetailInfo;
}

export interface ProductAssetDetailListData {
    next: string | null;
    previous: string | null;
    count: number;
    total_pages: number;
    results: ProductAssetDetail[];
}

export interface ProductAssetDetailResponse {
    status: boolean;
    data: ProductAssetDetailListData[];
    error: Record<string, any>;
}

export interface ProductAssetDetailRow extends ProductAssetDetail {
    srNo: number;
}