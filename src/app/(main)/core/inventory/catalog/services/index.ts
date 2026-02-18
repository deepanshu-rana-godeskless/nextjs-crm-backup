import { fetchApi } from "@/lib/api-utils";
import type {
    UserAccessPermissionsResponse,
    AllInvAssetTypeResponse,
    ProductCatalogListResponse,
    ProductCatalogMutationPayload,
    ProductCatalogMutationResponse,
    ProductAssetDetailResponse,
} from "../types/product-catalog";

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

/**
 * Get all inventory asset types (for the combobox)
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

/**
 * Get product catalog list with pagination
 * GET /api/inventory/product/details/?page={page}
 */
export async function getProductCatalogList(
    token: string,
    page: number = 1,
    cookies?: string
): Promise<ProductCatalogListResponse> {
    return fetchApi({
        endpoint: `/api/inventory/product/details/?page=${page}`,
        token,
        cookies,
    });
}

/**
 * Create, update, or delete a product catalog item
 * POST /api/godeskless/inventory/product-catalog/
 */
export async function mutateProductCatalog(
    token: string,
    payload: ProductCatalogMutationPayload,
    cookies?: string
): Promise<ProductCatalogMutationResponse> {
    return fetchApi({
        endpoint: "/api/godeskless/inventory/product-catalog/",
        token,
        method: "POST",
        body: payload,
        cookies,
    });
}

/**
 * Get product asset details (for drawer)
 * POST /api/inventory/product-asset/details/?page={page}
 */
export async function getProductAssetDetails(
    token: string,
    productId: number,
    page: number = 1,
    cookies?: string
): Promise<ProductAssetDetailResponse> {
    return fetchApi({
        endpoint: `/api/inventory/product-asset/details/?page=${page}`,
        token,
        method: "POST",
        body: { product_id: productId },
        cookies,
    });
}