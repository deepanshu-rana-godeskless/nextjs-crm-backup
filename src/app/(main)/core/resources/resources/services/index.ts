import { fetchApi, getApiBaseUrl } from "@/lib/api-utils";
import { UserAccessPermissionsResponse } from "../types/resources";

const baseUrl = getApiBaseUrl();

/**
 * Resources API services
 */
export async function getAllResources(token: string, pageNo: number, cookies?: string): Promise<any> {
    return fetchApi({ endpoint: `/api/v2/inventory/resource/?pagination=True&page=${pageNo}`, token, cookies });
}
export async function getAllInvResourceType(token: string, cookies?: string): Promise<any> {
    return fetchApi({ endpoint: `/api/admin/all_inv_resource_type/`, token, cookies });
}
export async function getAllInvLocation(token: string, cookies?: string): Promise<any> {
    return fetchApi({ endpoint: `/api/admin/all_location/optimised/`, token, cookies });
}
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

export async function createNewResource(
    payload: any,
    token: string,
): Promise<any> {
    return fetchApi({
        endpoint: `/api/v2/inventory/resource/`,
        token,
        body: payload,
        method: 'POST',
    });
}

// /api/freshservice/inventory/resource/

export async function createNewFreshServiceResource(
    payload: any,
    token: string,
): Promise<any> {
    return fetchApi({
        endpoint: `/api/freshservice/inventory/resource/`,
        token,
        body: payload,
        method: 'POST',
    });
}

export async function updateResource(
    id: number | string,
    payload: any,
    token: string,
): Promise<any> {
    return fetchApi({
        endpoint: `/api/inventory/resource/${id}/`,
        token,
        body: payload,
        method: 'PUT',
    });
}

export async function searchResource(

    payload: any,
    pageNo: number,
    token: string,
): Promise<any> {
    return fetchApi({
        endpoint: `/api/v2/inventory/search/resource/?pagination=True&page=${pageNo}`,
        token,
        body: payload,
        method: 'POST',
    });
}

// http://circledev.localhost:8000/api/v2/inventory/search/resource_type/?page=1
// http://circledev.localhost:8000/api/v2/inventory/search/resource/?pagination=True&page=1
