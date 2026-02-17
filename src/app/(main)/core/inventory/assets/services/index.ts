import { getApiBaseUrl } from "@/lib/api-utils";

const baseUrl = getApiBaseUrl();

/**
 * Assets API services
 */
export const assetsServices = {
    // Future API calls for assets
    // getAssets: async (token: string) => {
    //     const res = await fetch(`${baseUrl}/api/inventory/assets/`, {
    //         headers: { Authorization: `Bearer ${token}` },
    //     });
    //     return res.json();
    // },
};