import { getApiBaseUrl } from "@/lib/api-utils";

const baseUrl = getApiBaseUrl();

/**
 * Resources API services
 */
export const resourcesServices = {
    // Future API calls for resources
    // getResources: async (token: string) => {
    //     const res = await fetch(`${baseUrl}/api/resources/`, {
    //         headers: { Authorization: `Bearer ${token}` },
    //     });
    //     return res.json();
    // },
};