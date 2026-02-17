import { getApiBaseUrl } from "@/lib/api-utils";

const baseUrl = getApiBaseUrl();

/**
 * Distribution Map API services
 */
export const distributionMapServices = {
    // Future API calls for distribution map
    // getDistributionLocations: async (token: string) => {
    //     const res = await fetch(`${baseUrl}/api/distribution/map/`, {
    //         headers: { Authorization: `Bearer ${token}` },
    //     });
    //     return res.json();
    // },
};