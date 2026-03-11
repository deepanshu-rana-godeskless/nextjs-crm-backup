import { fetchApi } from "@/lib/api-utils";
import type {
    UserAccessPermissionResponse,
    StockLocationResponse,
    SearchStockPayload,
    SearchStockResponse,
    UpdateStockStatusPayload,
    UpdateStockStatusResponse,
    ActivityResponse,
} from "../types/stock";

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
// STOCK LOCATIONS (combo box – tab=stock)
// =========================================================================

/**
 * Get asset locations for the stock tab location filter.
 * GET /api/inventory/asset/location/?tab=stock
 */
export async function getStockLocations(
    token: string,
    cookies?: string
): Promise<StockLocationResponse> {
    return fetchApi({
        endpoint: "/api/inventory/asset/location/?tab=stock",
        token,
        cookies,
    });
}

// =========================================================================
// SEARCH STOCK BY STATUS
// =========================================================================

/**
 * Search stock by status, location, and free-text.
 * POST /api/inventory/search/stock_status/?page={page}
 */
export async function searchStockByStatus(
    token: string,
    page: number,
    payload: SearchStockPayload,
    cookies?: string
): Promise<SearchStockResponse> {
    return fetchApi({
        endpoint: `/api/inventory/search/stock_status/?page=${page}`,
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
 * Update the current_status of a stock item.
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
// STOCK ACTIVITIES
// =========================================================================

/**
 * Get stock activity timeline.
 *
 * For non-Consumable assets: pass `assetId` (inv_asset.id)
 *   → GET /api/inventory/asset/activities/?asset_id={assetId}
 *
 * For Consumable child-asset rows: pass `serialNo`
 *   → GET /api/inventory/asset/activities/?asset_id=&serial_no={serialNo}
 */
export async function getStockActivities(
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