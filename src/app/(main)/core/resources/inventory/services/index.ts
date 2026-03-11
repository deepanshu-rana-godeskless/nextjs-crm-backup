import { fetchApi } from "@/lib/api-utils";
import type {
    UserAccessPermissionResponse,
    InvResourceTypeResponse,
    ResourceListResponse,
    ProductResponse,
    ProductAssetResponse,
    AssetAllocationPayload,
    AssetAllocationResponse,
    ResourceInventoryResponse,
    SearchResourceInventoryPayload,
    TransferAssetResponse,
} from "../types/resource-inventory";

// =========================================================================
// USER ACCESS PERMISSIONS
// =========================================================================

/**
 * GET /api/admin/user_access_permission/v2/
 * Fetch user permissions — we need inventory_third_party_sync
 */
export async function getUserAccessPermissions(
    token: string,
    cookies?: string
): Promise<UserAccessPermissionResponse> {
    return fetchApi({
        endpoint: "/api/admin/user_access_permission/v2/",
        token,
        cookies,
    });
}

// =========================================================================
// INVENTORY RESOURCE TYPES (Header combo box)
// =========================================================================

/**
 * GET /api/admin/all_inv_resource_type/
 * Fetch resource types for header filter combo box
 */
export async function getAllInvResourceTypes(
    token: string,
    cookies?: string
): Promise<InvResourceTypeResponse> {
    return fetchApi({
        endpoint: "/api/admin/all_inv_resource_type/",
        token,
        cookies,
    });
}

// =========================================================================
// RESOURCE LIST (Dialog combo boxes)
// =========================================================================

/**
 * GET /api/v2/inventory/resource/list/?type=All
 * Fetch resource list for Add + Transfer dialogs
 */
export async function getResourceList(
    token: string,
    cookies?: string
): Promise<ResourceListResponse> {
    return fetchApi({
        endpoint: "/api/v2/inventory/resource/list/?type=All",
        token,
        cookies,
    });
}

// =========================================================================
// RESOURCE INVENTORY PRODUCTS (Add dialog product table)
// =========================================================================

/**
 * POST /api/godeskless/resource-inventory/product/?page={page}
 * Fetch products for a given resource
 */
export async function getResourceInventoryProducts(
    token: string,
    page: number,
    invResId: number,
    cookies?: string
): Promise<ProductResponse> {
    return fetchApi({
        endpoint: `/api/godeskless/resource-inventory/product/?page=${page}`,
        token,
        method: "POST",
        body: { inv_res_id: invResId },
        cookies,
    });
}

// =========================================================================
// RESOURCE PRODUCT ASSETS (Expandable sub-table in Add dialog)
// =========================================================================

/**
 * POST /api/godeskless/resource-product/asset/?page={page}
 * Fetch assets for a given product
 */
export async function getResourceProductAssets(
    token: string,
    page: number,
    productId: number,
    cookies?: string
): Promise<ProductAssetResponse> {
    return fetchApi({
        endpoint: `/api/godeskless/resource-product/asset/?page=${page}`,
        token,
        method: "POST",
        body: { product_id: productId },
        cookies,
    });
}

// =========================================================================
// ASSET ALLOCATION (Add + Transfer)
// =========================================================================

/**
 * POST /api/inventory/asset/allocation/
 * Allocate / transfer assets to a resource
 */
export async function allocateAssetToResource(
    token: string,
    payload: AssetAllocationPayload,
    cookies?: string
): Promise<AssetAllocationResponse> {
    return fetchApi({
        endpoint: "/api/inventory/asset/allocation/",
        token,
        method: "POST",
        body: payload,
        cookies,
    });
}

// =========================================================================
// SEARCH RESOURCE INVENTORY (Main data table)
// =========================================================================

/**
 * POST /api/inventory/search/resource_inventory/?page={page}
 * Search resource inventory with filters
 */
export async function searchResourceInventory(
    token: string,
    page: number,
    payload: SearchResourceInventoryPayload,
    cookies?: string
): Promise<ResourceInventoryResponse> {
    return fetchApi({
        endpoint: `/api/inventory/search/resource_inventory/?page=${page}`,
        token,
        method: "POST",
        body: payload,
        cookies,
    });
}

// =========================================================================
// TRANSFER ASSETS (Transfer dialog — fetch stock list)
// =========================================================================

/**
 * GET /api/inventory/asset/?asset_code=X&res_id=Y&new_res_id=Z
 * Fetch assets available for transfer
 */
export async function getTransferAssets(
    token: string,
    assetCode: string,
    resId: number,
    newResId: number,
    cookies?: string
): Promise<TransferAssetResponse> {
    const params = new URLSearchParams();
    params.append("asset_code", assetCode);
    params.append("res_id", String(resId));
    params.append("new_res_id", String(newResId));

    return fetchApi({
        endpoint: `/api/inventory/asset/?${params.toString()}`,
        token,
        cookies,
    });
}