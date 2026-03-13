import { getPreferenceCookie } from "@/lib/preference-cookies";


function parseCookieJSON<T>(key: string, defaultValue: T): T {
    if (typeof window === "undefined") return defaultValue;
    try {
        const value = getPreferenceCookie(key);
        return value ? JSON.parse(value) : defaultValue;
    } catch {
        return defaultValue;
    }
}

export function getPersonalInfo(): any {
    try {
        return getPreferenceCookie("personal_info");
    } catch {
        return undefined;
    }
};

export const getLanguageCode = (): string | undefined => {
    try {
        return getPreferenceCookie("language_code");
    } catch {
        return undefined;
    }
};