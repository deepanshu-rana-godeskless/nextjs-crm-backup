// ============================================================================
// Groups Utility Functions
// ============================================================================

/**
 * Calculate serial number for a row based on index and current page
 * @param index Row index (0-based)
 * @param currentPage Current page number (1-based)
 * @param pageSize Items per page (default: 20)
 * @returns Serial number for display
 */
export function calculateGroupSerialNumber(
    index: number,
    currentPage: number,
    pageSize: number = 20
): number {
    return (currentPage - 1) * pageSize + index + 1;
}

/**
 * Get timezone from cookies (for future use if needed)
 */
export function getGroupsTimezone(): string {
    if (typeof window === "undefined") return "UTC";

    const cookies = document.cookie.split(";");
    for (let cookie of cookies) {
        const [name, value] = cookie.trim().split("=");
        if (name === "timezone_code") {
            return decodeURIComponent(value);
        }
    }

    return "UTC";
}

/**
 * Validate hex color code
 */
export function isValidHexColor(hex: string): boolean {
    const sanitized = hex.replace("#", "").toUpperCase();
    return /^[0-9A-F]{6}$/.test(sanitized);
}

/**
 * Format hex color with # prefix if missing
 */
export function formatHexColor(hex: string): string {
    const sanitized = hex.replace("#", "").toUpperCase();
    if (sanitized.length === 6 && /^[0-9A-F]{6}$/.test(sanitized)) {
        return `#${sanitized}`;
    }
    return hex;
}

/**
 * Check if group can be deleted
 * Only groups with source === "GoDeskless" && is_system_generated === false can be deleted
 */
export function canDeleteGroup(source: string, isSystemGenerated: boolean): boolean {
    return source === "GoDeskless" && !isSystemGenerated;
}

/**
 * Check if group can be edited
 * Groups can be edited, but name and description are always disabled
 */
export function canEditGroup(): boolean {
    return true;
}
