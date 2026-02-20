import { getApiBaseUrl } from "@/lib/api-utils";

const baseUrl = getApiBaseUrl();

/**
 * Warehouse Manager - My Warehouses API services
 * Add API calls specific to warehouse listing/management here.
 */
export const warehouseManagerMyWarehousesServices = {
    // Example: Fetch warehouses assigned to the current warehouse manager
    // getMyWarehouses: async (token: string) => {
    //     const res = await fetch(`${baseUrl}/api/warehouse/my-warehouses/`, {
    //         headers: { Authorization: `Bearer ${token}` },
    //     });
    //     return res.json();
    // },
};
