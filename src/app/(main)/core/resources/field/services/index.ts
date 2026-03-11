import { fetchApi, getApiBaseUrl } from "@/lib/api-utils";
import { UserAccessPermissionsResponse } from "../types/field-resources";

const baseUrl = getApiBaseUrl();

/**
 * Resource Type API services
 */
export async function getAllFieldResource(token: string, pageNo: number, cookies?: string): Promise<any> {
    return fetchApi({ endpoint: `/api/v2/inventory/field_resource/?${pageNo}`, token, cookies });
}
export async function getAllFieldAgent(token: string, cookies?: string): Promise<any> {
    return fetchApi({ endpoint: `/api/inventory/field_agent/list/?request_type=all`, token, cookies });
}
export async function getMobileResources(token: string, cookies?: string): Promise<any> {
    return fetchApi({ endpoint: `/api/v2/inventory/resource/list/?type=Mobile`, token, cookies });
}
export async function getAllResources(token: string, cookies?: string): Promise<any> {
    return fetchApi({ endpoint: `/api/v2/inventory/resource/list/?type=all`, token, cookies });
}
export async function getLimitedAgents(token: string, cookies?: string): Promise<any> {
    return fetchApi({ endpoint: `/api/inventory/field_agent/list/?request_type=`, token, cookies });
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
export async function createNewFieldResource(
    payload: any,
    token: string,
): Promise<any> {
    return fetchApi({
        endpoint: `/api/v2/inventory/field_resource/`,
        token,
        body: payload,
        method: 'POST',
    });
}

export async function createNewFreshServiceFieldResource(
    payload: any,
    token: string,
): Promise<any> {
    return fetchApi({
        endpoint: `/api/freshservice/inventory/field_resource/`,
        token,
        body: payload,
        method: 'POST',
    });
}
// /api/freshservice/inventory/field_resource/

export async function updateFieldResource(
    payload: any,
    token: string,
): Promise<any> {
    return fetchApi({
        endpoint: `/api/v2/inventory/field_resource/`,
        token,
        body: payload,
        method: 'POST',
    });
}

export async function disassociateFieldResource(
    token: string,
    payload: any,
): Promise<any> {
    return fetchApi({
        endpoint: `/api/v2/inventory/field_resource/`,
        token,
        body: payload,
        method: 'POST',
    });
}

export async function searchFieldResource(

    payload: any,
    pageNo: number,
    token: string,
): Promise<any> {
    return fetchApi({
        endpoint: `/api/inventory/search/field_resource/?page=${pageNo}`,
        token,
        body: payload,
        method: 'POST',
    });
}

