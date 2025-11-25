export function getUserFirstName(): string {
    if (typeof window === "undefined") return "";
    try {
        const userRaw = localStorage.getItem("user");
        if (!userRaw) return "";
        const user = JSON.parse(userRaw);
        return user?.first_name || "";
    } catch {
        return "";
    }
}
