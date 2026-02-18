import { getApiBaseUrl } from "@/lib/api-utils";

const baseUrl = getApiBaseUrl();

/**
 * Guided Setup API services
 */
export const guidedSetupServices = {
    // Future API calls for guided setup
    // getSetupSteps: async (token: string) => {
    //     const res = await fetch(`${baseUrl}/api/setup/steps/`, {
    //         headers: { Authorization: `Bearer ${token}` },
    //     });
    //     return res.json();
    // },
};