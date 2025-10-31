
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

// Shared fetchApi utility for authenticated API calls
export async function fetchApi({ endpoint, token, method = 'GET', body, cookies }: {
    endpoint: string;
    token: string;
    method?: 'GET' | 'POST';
    body?: any;
    cookies?: string;
}) {
    const url = `${getApiBaseUrl()}${endpoint}`;
    const headers: Record<string, string> = {
        'Accept': 'application/json, text/plain, */*',
        'Authorization': `Bearer ${token}`,
    };
    if (method === 'POST') headers['Content-Type'] = 'application/json';
    if (cookies) headers['cookie'] = cookies;
    const res = await fetch(url, {
        method,
        headers,
        credentials: cookies ? 'include' : 'same-origin',
        ...(body ? { body: JSON.stringify(body) } : {}),
    });
    if (!res.ok) {
        return { status: false, data: null, error: { message: res.statusText, status: res.status } };
    }
    try {
        return await res.json();
    } catch {
        return { status: false, data: null, error: { message: 'Invalid JSON', status: res.status } };
    }
}
