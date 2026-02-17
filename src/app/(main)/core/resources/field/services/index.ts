import { getApiBaseUrl } from "@/lib/api-utils";

const baseUrl = getApiBaseUrl();

/**
 * Field Resources API services
 */
export const fieldResourcesServices = {
    // Future API calls for field resources
    // getFieldResources: async (token: string) => {
    //     const res = await fetch(`${baseUrl}/api/resources/field/`, {
    //         headers: { Authorization: `Bearer ${token}` },
    //     });
    //     return res.json();
    // },
};