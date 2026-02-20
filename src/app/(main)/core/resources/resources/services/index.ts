import { fetchApi, getApiBaseUrl } from "@/lib/api-utils";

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
        endpoint: `/api/inventory/search/resource/?pagination=True&page=${pageNo}`,
        token,
        body: payload,
        method: 'POST',
    });
}

