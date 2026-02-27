// Centralized API base URL resolver for client and server environments
export const INSTANCE_NAME = "circledev";
export function getApiBaseUrl(): string {
  // TEMP: Use remote dev API for local development
  if (typeof window !== "undefined" && window.location.hostname === "localhost") {
    return `https://${INSTANCE_NAME}.godeskless.com`;
  }
  // Use window.location.origin on the client
  if (typeof window !== "undefined") {
    return window.location.origin;
  }
  // Fallback for SSR: use localhost
  return "http://localhost:3000";
}

export function getSocketBaseUrl(): string {
  // TEMP: Use remote dev WebSocket for local development
  if (typeof window !== "undefined" && window.location.hostname === "localhost") {
    return `wss://${INSTANCE_NAME}.godeskless.com`;
  }
  // Use ws/wss based on current protocol
  if (typeof window !== "undefined") {
    return window.location.protocol === "https:" ? "wss://" + window.location.host : "ws://" + window.location.host;
  }
  // Fallback for SSR: use localhost
  return "ws://localhost:3000";
}

interface FetchApiOptions {
  endpoint: string;
  token: string;
  method?: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  body?: any;
  cookies?: string;
  isFormData?: boolean;
}

// Shared fetchApi utility for authenticated API calls
export async function fetchApi<T = any>({
  endpoint,
  token,
  method = "GET",
  body,
  cookies,
  isFormData = false,
}: FetchApiOptions): Promise<T> {
  const url = `${getApiBaseUrl()}${endpoint}`;

  const headers: Record<string, string> = {
    Accept: "application/json, text/plain, */*",
    Authorization: `Bearer ${token}`,
  };

  // Only set Content-Type for JSON bodies
  if (!isFormData && method !== "GET") {
    headers["Content-Type"] = "application/json";
  }

  if (cookies) headers["cookie"] = cookies;

  try {
    const response = await fetch(url, {
      method,
      headers,
      credentials: cookies ? "include" : "same-origin",
      body:
        method !== "GET"
          ? isFormData
            ? body
            : JSON.stringify(body)
          : undefined,
    });

    if (!response.ok) {
      // Handle Session Expiry
      if (response.status === 401) {
        handleUnauthorized();
      }

      const errorText = await response.text();
      return {
        status: false,
        data: null,
        error: {
          message: errorText || response.statusText,
          status: response.status,
        },
      } as any;
    }

    // Parse JSON safely
    try {
      return await response.json();
    } catch {
      return {
        status: false,
        data: null,
        error: { message: "Invalid JSON", status: response.status },
      } as any;
    }
  } catch (error: any) {
    return {
      status: false,
      data: null,
      error: { message: error.message, status: 500 },
    } as any;
  }
}
let isRedirecting = false;

function handleUnauthorized() {
  if (typeof window !== "undefined" && !isRedirecting) {
    isRedirecting = true;

    window.dispatchEvent(new Event("session-expired"));
    localStorage.removeItem("token");
    sessionStorage.clear();
     window.location.href =
      "/fieldlink/auth/v2/login?sessionExpired=true";
  }
}