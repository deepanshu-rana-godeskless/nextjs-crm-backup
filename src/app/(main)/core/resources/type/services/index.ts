import { fetchApi, getApiBaseUrl } from "@/lib/api-utils";

const baseUrl = getApiBaseUrl();

/**
 * Resource Type API services
 */
export async function getAllResourceType(token: string, pageNo: number, cookies?: string): Promise<any> {
    return fetchApi({ endpoint: `/api/inventory/resource_type/?page=${pageNo}`, token, cookies });
}

export async function createNewResourceType(
    payload: any,
    token: string,
): Promise<any> {
    return fetchApi({
        endpoint: `/api/inventory/resource_type/`,
        token,
        body: payload,
        method: 'POST',
    });
}


export async function updateResourceType(
    id: number | string,
    payload: any,
    token: string,
): Promise<any> {
    return fetchApi({
        endpoint: `/api/inventory/resource_type/${id}/`,
        token,
        body: payload,
        method: 'PUT',
    });
}

export async function searchResourceType(

    payload: any,
    pageNo: number,
    token: string,
): Promise<any> {
    return fetchApi({
        endpoint: `/api/inventory/search/resource_type/?page=${pageNo}`,
        token,
        body: payload,
        method: 'POST',
    });
}

