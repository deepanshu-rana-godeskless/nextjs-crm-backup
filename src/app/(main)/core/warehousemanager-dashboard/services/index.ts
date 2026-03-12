import { fetchApi } from "@/lib/api-utils";
import type {
  Scope,
  ConsumableCountData,
  LocationResponse,
  CategoryResponse,
  FieldAgentResponse,
  StockResponse,
} from "../types/warehousemanagerdashboard";

export async function getConsumableCounts(
  token: string,
  scope: Scope,
  cookies?: string
): Promise<{ status: boolean; data: ConsumableCountData[] }> {
  return fetchApi({
    endpoint: "/api/inventory/warehouse-dashboard/consumable-non-consumable-counts/",
    method: "POST",
    body: { scope },
    token,
    cookies,
  });
}

export async function getLocations(
  token: string,
  page: number = 1,
  scope: Scope,
  cookies?: string
): Promise<{ status: boolean; data: LocationResponse[] }> {
  return fetchApi({
    endpoint: `/api/inventory/warehouse-dashboard/get_warehouse_locations/?page=${page}`,
    method: "POST",
    body: { scope },
    token,
    cookies,
  });
}

export async function getCategories(
  token: string,
  page: number = 1,
  scope: Scope,
  cookies?: string
): Promise<{ status: boolean; data: CategoryResponse[] }> {
  return fetchApi({
    endpoint: `/api/inventory/get_categories_for_warehouse_dashboard/?page=${page}`,
    method: "POST",
    body: { scope },
    token,
    cookies,
  });
}

export async function getFieldAgents(
  token: string,
  page: number = 1,
  scope: Scope,
  cookies?: string
): Promise<{ status: boolean; data: FieldAgentResponse[] }> {
  return fetchApi({
    endpoint: `/api/inventory/warehouse-dashboard/field_agents/?page=${page}`,
    method: "POST",
    body: { scope },
    token,
    cookies,
  });
}

export async function getStock(
  token: string,
  page: number = 1,
  scope: Scope,
  cookies?: string
): Promise<{ status: boolean; data: StockResponse[] }> {
  return fetchApi({
    endpoint: `/api/inventory/get_assetdata_for_warehouse_dashboard/?page=${page}`,
    method: "POST",
    body: { scope },
    token,
    cookies,
  });
}

/** Fetch stock filtered by type: "consumable" | "non_consumable" | "all" */
export async function getStockByType(
  token: string,
  page: number = 1,
  scope: Scope,
  stockType: "consumable" | "non_consumable" | "all",
  cookies?: string
): Promise<{ status: boolean; data: StockResponse[] }> {
  return fetchApi({
    endpoint: `/api/inventory/stock/status/list/?page=${page}&scope=${scope}&stock_type=${stockType}`,
    method: "GET",
    token,
    cookies,
  });
}

/** Fetch stock filtered by type: inventory type id */
export async function getStockByInvType(
  token: string,
  page: number,
  scope: Scope,
  invTypeId: number | string,
  cookies?: string
): Promise<{ status: boolean; data: StockResponse[] }> {
  return fetchApi({
    endpoint: `/api/inventory/stock/status/list/?page=${page}&scope=${scope}&inv_type_id=${invTypeId}`,
    method: "GET",
    token,
    cookies,
  });
}

/** Fetch location list for stock filter dropdown — GET /api/inventory/asset/location/?tab=stock */
export async function getStockLocations(
  token: string,
  cookies?: string
): Promise<{ status: boolean; data: { id: number | string; name: string }[][] }> {
  return fetchApi({
    endpoint: "/api/inventory/asset/location/?tab=stock",
    method: "GET",
    token,
    cookies,
  });
}

/** Search/filter stock — POST /api/inventory/search/stock_status/?page=N
 *  Payload matches AngularJS invGetSearchStockStatus exactly.
 */
export async function searchStock(
  token: string,
  page: number = 1,
  filters: {
    assetName?: string;
    assetSerial?: string;
    assetStatus?: string;
    location?: string | number;
  },
  cookies?: string
): Promise<{ status: boolean; data: StockResponse[] }> {
  return fetchApi({
    endpoint: `/api/inventory/search/stock_status/?page=${page}`,
    method: "POST",
    body: {
      asset_code: "",
      serial_no: filters.assetSerial ?? "",
      asset_name: filters.assetName ?? "",
      current_status: filters.assetStatus ?? "",
      location: filters.location ?? "",
    },
    token,
    cookies,
  });
}