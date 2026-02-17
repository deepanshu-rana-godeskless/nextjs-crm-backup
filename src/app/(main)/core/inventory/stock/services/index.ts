import { getApiBaseUrl } from "@/lib/api-utils";

const baseUrl = getApiBaseUrl();

/**
 * Stock API services
 */
export const stockServices = {
    // Future API calls for stock
    // getStockLevels: async (token: string) => {
    //     const res = await fetch(`${baseUrl}/api/inventory/stock/`, {
    //         headers: { Authorization: `Bearer ${token}` },
    //     });
    //     return res.json();
    // },
};