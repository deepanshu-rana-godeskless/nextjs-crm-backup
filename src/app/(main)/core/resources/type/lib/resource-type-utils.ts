import { getPreferenceCookie } from "@/lib/preference-cookies";

function parseCookieJSON<T>(key: string, defaultValue: T): T {
    if (typeof window === "undefined") return defaultValue;
    try {
        const cookies = document.cookie.split("; ");
        for (const cookie of cookies) {
            const [name, value] = cookie.split("=");
            if (name === key) {
                return JSON.parse(decodeURIComponent(value));
            }
        }
        return defaultValue;
    } catch {
        return defaultValue;
    }
}

/**
 * Get warehouse manager status from cookies
 * Extracts personal_info.agent_info.agent_type and checks if it's 'Warehouse Manager'
 */
export function getWarehouseManagerStatus(): boolean {
    if (typeof window === "undefined") return false;

    const personalInfo = parseCookieJSON("personal_info", {} as any);
    const agentType = (personalInfo as any)?.agent_info?.agent_type;
    return agentType === "Warehouse Manager";
}

export const getThirdPartyInvSync = (): string | undefined => {
  try {
    return getPreferenceCookie("inv_third_party_sync");
  } catch {
    return undefined;
  }
};