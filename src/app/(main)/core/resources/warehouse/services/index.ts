import { getApiBaseUrl } from "@/lib/api-utils";

const baseUrl = getApiBaseUrl();

/**
 * Warehouse Resources API services
 */
export const warehouseResourcesServices = {
    // Future API calls for warehouse resources
    // getWarehouseResources: async (token: string) => {
    //     const res = await fetch(`${baseUrl}/api/resources/warehouse/`, {
    //         headers: { Authorization: `Bearer ${token}` },
    //     });
    //     return res.json();
    // },
};