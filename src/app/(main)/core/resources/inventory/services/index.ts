import { getApiBaseUrl } from "@/lib/api-utils";

const baseUrl = getApiBaseUrl();

/**
 * Resource Inventory API services
 */
export const resourceInventoryServices = {
    // Future API calls for resource inventory
    // getResourceInventory: async (token: string) => {
    //     const res = await fetch(`${baseUrl}/api/resources/inventory/`, {
    //         headers: { Authorization: `Bearer ${token}` },
    //     });
    //     return res.json();
    // },
};