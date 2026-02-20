import { getApiBaseUrl } from "@/lib/api-utils";

const baseUrl = getApiBaseUrl();

/**
 * Inventory API services
 */
export const inventoryServices = {
    // Future API calls for inventory
    // getInventoryItems: async (token: string) => {
    //     const res = await fetch(`${baseUrl}/api/inventory/items/`, {
    //         headers: { Authorization: `Bearer ${token}` },
    //     });
    //     return res.json();
    // },
};