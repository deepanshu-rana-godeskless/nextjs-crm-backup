/**
 * Utility functions for the Resource Inventory module
 */

// =========================================================================
// COOKIE PARSING
// =========================================================================

/**
 * Parse JSON safely from cookies
 */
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

// =========================================================================
// WAREHOUSE MANAGER STATUS
// =========================================================================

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

// =========================================================================
// SERIAL NUMBER CALCULATION
// =========================================================================

/**
 * Calculate serial number for table display
 * Formula: (pageNumber - 1) * pageSize + index + 1
 */
export function calculateSerialNumber(
    pageNumber: number,
    index: number,
    pageSize: number = 20
): number {
    return (pageNumber - 1) * pageSize + index + 1;
}
