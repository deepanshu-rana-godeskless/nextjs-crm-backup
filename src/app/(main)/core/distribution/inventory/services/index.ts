import { fetchApi } from "@/lib/api-utils";

export async function getInventoryStockList(token: string, pageNo: number, cookies?: string): Promise<any> {
    return fetchApi({ endpoint: `/api/inventory/stock/list/?page=${pageNo}`, token, cookies });
}
