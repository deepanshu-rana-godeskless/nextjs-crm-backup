import { fetchApi, getApiBaseUrl } from "@/lib/api-utils";

const baseUrl = getApiBaseUrl();

/**
 * Resource Type API services
 */
export async function getWareHouseswithManager(token: string, pageNo: number, cookies?: string): Promise<any> {
    return fetchApi({ endpoint: `/api/inventory/warehouse_manager_Res_map/?pagination=True&page=${pageNo}`, token, cookies });
}
export async function getWarehouseLocation(token: string, cookies?: string): Promise<any> {
    return fetchApi({ endpoint: `/api/inventory/warehouse_resource/list/?type=Fixed`, token, cookies });
}

export async function getManager(token: string, cookies?: string): Promise<any> {
    return fetchApi({ endpoint: `/api/inventory/warehouse_manager/list/?request_type=all`, token, cookies });
}

export async function getLimitedAgents(token: string, cookies?: string): Promise<any> {
    return fetchApi({ endpoint: `/api/inventory/field_agent/list/?request_type=`, token, cookies });
}

export async function createWarehouseMapping(
    payload: any,
    token: string,
): Promise<any> {
    return fetchApi({
        endpoint: `/api/inventory/create_update_warehouse_mapping/`,
        token,
        body: payload,
        method: 'POST',
    });
}


export async function getAssignedWarehousesByManager(
    id: number | null,
    token: string,
): Promise<any> {
    return fetchApi({
        endpoint: `/api/inventory/warehouse-dashboard/get_assigned_warehouses/`,
        token,
        body: {"warehouse_manager_id":id},
        method: 'POST',
    });
}

export async function disassociateWarehouseMapping(
    token: string,
    payload: any,
): Promise<any> {
    return fetchApi({
        endpoint: `/api/inventory/create_update_warehouse_mapping/`,
        token,
        body: payload,
        method: 'POST',
    });
}

export async function searchWareHousewWthManaget(

    payload: any,
    pageNo: number,
    token: string,
): Promise<any> {
    return fetchApi({
        endpoint: `/api/inventory/warehouse_manager_Res_map/?pagination=True&page=${pageNo}`,
        token,
        body: payload,
        method: 'POST',
    });
}

