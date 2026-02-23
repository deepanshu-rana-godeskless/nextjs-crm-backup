import { fetchApi } from "@/lib/api-utils";
import type {
    UserAccessPermissionsResponse,
    AllInvAssetTypeResponse,
    RequestorLocationListResponse,
    AssetLocationResponse,
    AllLocationsOptimisedResponse,
    InventoryListResponse,
    InventoryFilterParams,
    ProductCatalogByTypeResponse,
    CreateInventoryPayload,
    CreateInventoryResponse,
    UpdateInventoryPayload,
    UpdateInventoryResponse,
    BulkUploadInventoryResponse,
    SyncAssetsResponse,
} from "../types/inventory";

// =========================================================================
// USER ACCESS PERMISSIONS
// =========================================================================

/**
 * Get user access permissions to check inventory_third_party_sync flag
 * GET /api/admin/user_access_permission/v2/
 */
export async function getUserAccessPermissions(
    token: string,
    cookies?: string
): Promise<UserAccessPermissionsResponse> {
    return fetchApi({
        endpoint: "/api/admin/user_access_permission/v2/",
        token,
        cookies,
    });
}

// =========================================================================
// INVENTORY ASSET TYPES (Combo box data)
// =========================================================================

/**
 * Get all inventory asset types
 * GET /api/admin/all_inv_asset_type/
 */
export async function getAllInvAssetTypes(
    token: string,
    cookies?: string
): Promise<AllInvAssetTypeResponse> {
    return fetchApi({
        endpoint: "/api/admin/all_inv_asset_type/",
        token,
        cookies,
    });
}

// =========================================================================
// REQUESTOR LOCATION LIST (Assigned To combo box)
// =========================================================================

/**
 * Get requestor location list
 * GET /api/requestor/location/list/
 */
export async function getRequestorLocationList(
    token: string,
    cookies?: string
): Promise<RequestorLocationListResponse> {
    return fetchApi({
        endpoint: "/api/requestor/location/list/",
        token,
        cookies,
    });
}

// =========================================================================
// ASSET LOCATIONS (Location combo box for filter)
// =========================================================================

/**
 * Get asset locations for inventory tab
 * GET /api/inventory/asset/location/?tab=inventory
 */
export async function getAssetLocations(
    token: string,
    cookies?: string
): Promise<AssetLocationResponse> {
    return fetchApi({
        endpoint: "/api/inventory/asset/location/?tab=inventory",
        token,
        cookies,
    });
}

// =========================================================================
// ALL LOCATIONS OPTIMISED (Add Inventory form – Initial location)
// =========================================================================

/**
 * Get all locations (optimised) for Add Inventory form
 * GET /api/admin/all_location/optimised/
 */
export async function getAllLocationsOptimised(
    token: string,
    cookies?: string
): Promise<AllLocationsOptimisedResponse> {
    return fetchApi({
        endpoint: "/api/admin/all_location/optimised/",
        token,
        cookies,
    });
}

// =========================================================================
// INVENTORY LIST
// =========================================================================

/**
 * Get inventory list with pagination and optional filters
 * GET /api/inventory/asset/?pagination=True&page={page}&...filters
 */
export async function getInventoryList(
    token: string,
    page: number = 1,
    filters?: InventoryFilterParams,
    cookies?: string
): Promise<InventoryListResponse> {
    const params = new URLSearchParams();
    params.append("pagination", "True");
    params.append("page", String(page));

    if (filters) {
        if (filters.search_text) params.append("search_text", filters.search_text);
        if (filters.asset_type) params.append("asset_type", String(filters.asset_type));
        if (filters.checked_out_to) params.append("checked_out_to", String(filters.checked_out_to));
        if (filters.location) params.append("location", String(filters.location));
    }

    return fetchApi({
        endpoint: `/api/inventory/asset/?${params.toString()}`,
        token,
        cookies,
    });
}

// =========================================================================
// PRODUCT CATALOG BY INV TYPE
// =========================================================================

/**
 * Get product catalog items filtered by inventory type
 * POST /api/godeskless/inventory/inv-type-product-catalog/
 */
export async function getProductCatalogByInvType(
    token: string,
    gdInvTypeId: number,
    cookies?: string
): Promise<ProductCatalogByTypeResponse> {
    return fetchApi({
        endpoint: "/api/godeskless/inventory/inv-type-product-catalog/",
        token,
        method: "POST",
        body: { gd_inv_type_id: gdInvTypeId },
        cookies,
    });
}

// =========================================================================
// CREATE INVENTORY
// =========================================================================

/**
 * Create a new inventory item
 * POST /api/inventory/asset/
 */
export async function createInventory(
    token: string,
    payload: CreateInventoryPayload,
    cookies?: string
): Promise<CreateInventoryResponse> {
    return fetchApi({
        endpoint: "/api/inventory/asset/",
        token,
        method: "POST",
        body: payload,
        cookies,
    });
}

// =========================================================================
// UPDATE INVENTORY
// =========================================================================

/**
 * Update an existing inventory item
 * PUT /api/inventory/asset/{id}/
 */
export async function updateInventory(
    token: string,
    id: number,
    payload: UpdateInventoryPayload,
    cookies?: string
): Promise<UpdateInventoryResponse> {
    return fetchApi({
        endpoint: `/api/inventory/asset/${id}/`,
        token,
        method: "PUT",
        body: payload,
        cookies,
    });
}

// =========================================================================
// BULK UPLOAD INVENTORY
// =========================================================================

/**
 * Bulk upload inventory from CSV
 * POST /api/inventory/asset/bulk_upload/
 */
export async function bulkUploadInventory(
    token: string,
    file: File,
    cookies?: string
): Promise<BulkUploadInventoryResponse> {
    const formData = new FormData();
    formData.append("inventory_asset_bulk_upload", file);

    return fetchApi({
        endpoint: "/api/inventory/asset/bulk_upload/",
        token,
        method: "POST",
        body: formData,
        isFormData: true,
        cookies,
    });
}

// =========================================================================
// SYNC ASSETS
// =========================================================================

/**
 * Sync assets from remote server
 * GET /api/get/assets/sync/?tenant_name={tenantName}
 */
export async function syncAssets(
    token: string,
    tenantName: string,
    cookies?: string
): Promise<SyncAssetsResponse> {
    return fetchApi({
        endpoint: `/api/get/assets/sync/?tenant_name=${tenantName}`,
        token,
        cookies,
    });
}