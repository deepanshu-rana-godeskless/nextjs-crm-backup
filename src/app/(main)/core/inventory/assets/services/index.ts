import { fetchApi } from "@/lib/api-utils";
import type {
    UserAccessPermissionResponse,
    AssetLocationResponse,
    SearchAssetPayload,
    SearchAssetResponse,
    UpdateStockStatusPayload,
    UpdateStockStatusResponse,
    ActivityResponse,
} from "../types/assets";

// =========================================================================
// USER ACCESS PERMISSIONS
// =========================================================================

/**
 * Get user access permissions to check inventory_third_party_sync flag.
 * GET /api/admin/user_access_permission/v2/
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
// ASSET LOCATIONS (combo box – tab=asset)
// =========================================================================

/**
 * Get asset locations for the asset tab location filter.
 * GET /api/inventory/asset/location/?tab=asset
 */
export async function getAssetLocations(
    token: string,
    cookies?: string
): Promise<AssetLocationResponse> {
    return fetchApi({
        endpoint: "/api/inventory/asset/location/?tab=asset",
        token,
        cookies,
    });
}

// =========================================================================
// SEARCH ASSETS BY STATUS
// =========================================================================

/**
 * Search assets by status, location, and free-text.
 * POST /api/inventory/search/asset_status/?page={page}
 */
export async function searchAssetsByStatus(
    token: string,
    page: number,
    payload: SearchAssetPayload,
    cookies?: string
): Promise<SearchAssetResponse> {
    return fetchApi({
        endpoint: `/api/inventory/search/asset_status/?page=${page}`,
        token,
        method: "POST",
        body: payload,
        cookies,
    });
}

// =========================================================================
// UPDATE STOCK STATUS
// =========================================================================

/**
 * Update the current_status of a deployed asset stock.
 * PUT /api/inventory/asset/stock/{id}/
 */
export async function updateStockStatus(
    token: string,
    id: number,
    payload: UpdateStockStatusPayload,
    cookies?: string
): Promise<UpdateStockStatusResponse> {
    return fetchApi({
        endpoint: `/api/inventory/asset/stock/${id}/`,
        token,
        method: "PUT",
        body: payload,
        cookies,
    });
}

// =========================================================================
// ASSET ACTIVITIES
// =========================================================================

/**
 * Get asset activity timeline.
 *
 * For non-Consumable assets: pass `assetId` (inv_asset.id)
 *   → GET /api/inventory/asset/activities/?asset_id={assetId}
 *
 * For Consumable child-asset rows: pass `serialNo`
 *   → GET /api/inventory/asset/activities/?asset_id=&serial_no={serialNo}
 */
export async function getAssetActivities(
    token: string,
    params: { assetId?: number; serialNo?: string },
    cookies?: string
): Promise<ActivityResponse> {
    const qs = params.serialNo
        ? `asset_id=&serial_no=${encodeURIComponent(params.serialNo)}`
        : `asset_id=${params.assetId ?? ""}`;

    return fetchApi({
        endpoint: `/api/inventory/asset/activities/?${qs}`,
        token,
        cookies,
    });
}