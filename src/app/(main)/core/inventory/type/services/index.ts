import { fetchApi } from "@/lib/api-utils";
import type {
    UserAccessPermissionsResponse,
    InventoryTypeListResponse,
    CreateInventoryTypePayload,
    CreateInventoryTypeResponse,
    UpdateInventoryTypePayload,
    UpdateInventoryTypeResponse,
    SearchInventoryTypePayload,
    SearchInventoryTypeResponse,
} from "../types/inventory-type";

/**
 * Get user access permissions to check inventory_third_party_sync flag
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

/**
 * Get inventory types list with pagination
 * GET /api/inventory/asset_type/?page={page}
 */
export async function getInventoryTypesList(
    token: string,
    page: number = 1,
    cookies?: string
): Promise<InventoryTypeListResponse> {
    return fetchApi({
        endpoint: `/api/inventory/asset_type/?page=${page}`,
        token,
        cookies,
    });
}

/**
 * Create a new inventory type
 * POST /api/inventory/asset_type/
 */
export async function createInventoryType(
    token: string,
    payload: CreateInventoryTypePayload,
    cookies?: string
): Promise<CreateInventoryTypeResponse> {
    return fetchApi({
        endpoint: "/api/inventory/asset_type/",
        token,
        method: "POST",
        body: payload,
        cookies,
    });
}

/**
 * Update an inventory type
 * PUT /api/inventory/asset_type/{id}/
 */
export async function updateInventoryType(
    token: string,
    id: number,
    payload: UpdateInventoryTypePayload,
    cookies?: string
): Promise<UpdateInventoryTypeResponse> {
    return fetchApi({
        endpoint: `/api/inventory/asset_type/${id}/`,
        token,
        method: "PUT",
        body: payload,
        cookies,
    });
}

/**
 * Search inventory types
 * POST /api/inventory/search/asset_type/?page={page}
 */
export async function searchInventoryTypes(
    token: string,
    payload: SearchInventoryTypePayload,
    page: number = 1,
    cookies?: string
): Promise<SearchInventoryTypeResponse> {
    return fetchApi({
        endpoint: `/api/inventory/search/asset_type/?page=${page}`,
        token,
        method: "POST",
        body: payload,
        cookies,
    });
}
