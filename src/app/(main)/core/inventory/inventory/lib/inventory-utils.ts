/**
 * Utility functions for the Inventory module
 */

import { formatToIST } from "@/lib/utils";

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
// CLIENT CRM TYPE
// =========================================================================

/**
 * Get CRM type from clientInfo cookie
 * Used to determine button visibility for Freshservice integration
 */
export function getClientCrmType(): string | null {
    if (typeof window === "undefined") return null;

    const clientInfo = parseCookieJSON("clientInfo", {} as any);
    return (clientInfo as any)?.crm_type ?? null;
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

// =========================================================================
// ACTION VISIBILITY
// =========================================================================

/**
 * Determine if actions (Edit) should be visible for an inventory row
 * Hidden if invThirdPartySync or isWarehouseManager is true
 */
export function getActionVisibility(
    invThirdPartySync: boolean = false,
    isWarehouseManager: boolean = false
): boolean {
    return !(invThirdPartySync || isWarehouseManager);
}

// =========================================================================
// DATE FORMATTING
// =========================================================================

/**
 * Format date string for display in IST timezone (without seconds)
 */
export function formatInventoryDate(dateString: string | null | undefined): string {
    if (!dateString) return "-";
    return formatToIST(dateString, {
        second: undefined,
    });
}

// =========================================================================
// QUANTITY DISPLAY
// =========================================================================

/**
 * Get display value for quantity columns
 * Only shows quantity for Consumable type, otherwise shows '-'
 */
export function getQuantityDisplay(
    rootAssetTypeName: string,
    quantity: number
): string | number {
    return rootAssetTypeName === "Consumable" ? quantity : "-";
}

// =========================================================================
// PURCHASE COST FORMATTING
// =========================================================================

/**
 * Format purchase cost for display
 */
export function formatPurchaseCost(cost: number | null | undefined): string {
    if (cost === null || cost === undefined) return "-";
    return `$${cost.toLocaleString()}`;
}
