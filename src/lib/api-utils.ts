// Centralized API base URL resolver for client and server environments
export function getApiBaseUrl(): string {
    // TEMP: Use remote dev API for local development
    if (typeof window !== "undefined" && window.location.hostname === "localhost") {
        return "https://circledev.godeskless.com/api";
    }
    // Use window.location.origin on the client
    if (typeof window !== "undefined") {
        return window.location.origin;
    }
    // Fallback for SSR: use localhost
    return "http://localhost:3000";
}
