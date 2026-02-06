export function getPersonalInfo(): string | undefined {
    if (typeof window === "undefined") return;

    try {
        return JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
        return undefined;
    }
}

export function getClientInfo(): string | undefined {
    if (typeof window === "undefined") return;

    try {
        return JSON.parse(localStorage.getItem("client_info") || "{}");
    } catch {
        return undefined;
    }
}

// Get timezone from cookies (default to empty string if not found)
export const getTimezoneFromCookie = () => {
    const tzCookie = document.cookie
        .split("; ")
        .find(row => row.startsWith("selectedTz="));

    if (!tzCookie) return "";

    try {
        const decoded = decodeURIComponent(tzCookie.split("=")[1]);
        const parsed = JSON.parse(decoded);
        return parsed || "";
    } catch (e) {
        console.error("Failed to parse timezone cookie", e);
        return "";
    }
};

export function setLanguageCodeToCookie(languageCode: any): void {
    document.cookie = `language_code=${languageCode}; path=/; secure; samesite=strict`;
}

export function setTimezoneToCookie(tzName: any, tzCode: any): void {
    document.cookie = `selectedTz=${encodeURIComponent(JSON.stringify({name: tzName, code: tzCode}))}; path=/; secure; samesite=strict`;
    document.cookie = `timezone_name=${tzName}; path=/; secure; samesite=strict`;
    document.cookie = `timezone_code=${tzCode}; path=/; secure; samesite=strict`;
}