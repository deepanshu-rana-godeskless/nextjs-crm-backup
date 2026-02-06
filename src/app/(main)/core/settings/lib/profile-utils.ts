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