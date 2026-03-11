import { fetchApi } from "@/lib/api-utils";

// All Warehouses List API
export async function getAllWarehousesList(token: string, page: number = 1, payload:any, cookies?: string): Promise<any> {
    return fetchApi({
        endpoint: `/api/inventory/get_warehousewise_data/?page=${page}`,
        token,
        method: 'POST',
        body: payload,
        cookies
    });
}

// Warehouse Stock Total API
export async function getWarehouseStockTotal(token: string, payload:any, cookies?: string): Promise<any> {
    return fetchApi({
        endpoint: `/api/inventory/warehouse/overall-totals/`,
        token,
        method: 'POST',
        body: payload,
        cookies
    });
}

// Warehouse asset List API
export async function getWarehouseAssetList(token: string, page: number = 1, payload:any, cookies?: string): Promise<any> {
    return fetchApi({
        endpoint: `/api/inventory/warehouse_id_wise_asset/data/?page=${page}`,
        token,
        method: 'POST',
        body: payload,
        cookies
    });
}