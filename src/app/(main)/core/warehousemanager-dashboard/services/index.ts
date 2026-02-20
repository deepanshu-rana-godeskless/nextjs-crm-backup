import { getApiBaseUrl } from "@/lib/api-utils";

const baseUrl = getApiBaseUrl();

/**
 * Warehouse Manager Dashboard API services
 * Add API calls specific to the WM dashboard here.
 */
export const warehouseManagerDashboardServices = {
    // Example: Fetch warehouse manager dashboard analytics
    // getDashboardAnalytics: async (token: string) => {
    //     const res = await fetch(`${baseUrl}/api/warehouse/dashboard/analytics/`, {
    //         headers: { Authorization: `Bearer ${token}` },
    //     });
    //     return res.json();
    // },
};
