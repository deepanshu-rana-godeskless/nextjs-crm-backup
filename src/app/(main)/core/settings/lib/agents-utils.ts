// ============================================================================
// Agents Utility Functions
// ============================================================================

import type { AgentItem } from "../types/agents";
import { getPreferenceCookie } from "@/lib/preference-cookies";

/**
 * Format date for API (YYYY-MM-DD)
 * Uses local timezone to avoid UTC conversion issues
 * @param date - Date object or undefined
 * @returns Formatted date string or empty string
 */
export function formatDateForApi(date: Date | undefined): string {
    if (!date) return "";
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

/**
 * Get display name with fallback
 * @param agent - Agent item
 * @returns Full name, or combination of first/last name, or email as fallback
 */
export function getAgentDisplayName(agent: AgentItem): string {
    if (agent.full_name) return agent.full_name;
    const name = `${agent.first_name || ""} ${agent.last_name || ""}`.trim();
    return name || agent.email || "Unknown";
}

/**
 * Format roles array to comma-separated string
 * Handles empty arrays, single roles, and multiple roles
 * @param multiRole - Array of role names
 * @returns Formatted string or "Not Available"
 */
export function formatRoles(multiRole: string[] | undefined): string {
    if (!multiRole || multiRole.length === 0) return "Not Available";
    return multiRole.join(", ");
}

/**
 * Determine verification status based on complex logic
 * Logic:
 * 1. If is_superuser is true → return is_active
 * 2. If agent_role == 'Dispatcher' AND !is_superuser → return is_dispatcher_verified
 * 3. Else (agent_role != 'Dispatcher' AND !is_superuser) → return is_active
 * 
 * @param agent - Agent item
 * @returns Boolean indicating verification status
 */
export function getVerificationStatus(agent: AgentItem): boolean {
    // Logic 1: if is_superuser is true
    if (agent.is_superuser) {
        return agent.is_active;
    }

    // Logic 2: if agent_role == 'Dispatcher' AND !is_superuser
    if (agent.agent_role === "Dispatcher") {
        return agent.is_dispatcher_verified;
    }

    // Logic 3: else (agent_role != 'Dispatcher' AND !is_superuser)
    return agent.is_active;
}

/**
 * Get location display string
 * Only show location if latitude exists and is not 0
 * @param agent - Agent item
 * @returns Location name, line1, or "-" if no valid location
 */
export function getLocationDisplay(agent: AgentItem): string {
    const loc = agent.user_location;

    // Check if location exists and has valid latitude
    if (!loc || !loc.latitude || loc.latitude === 0) {
        return "-";
    }

    // Return name or line1, whichever is available
    return loc.name || loc.line1 || "-";
}

/**
 * Calculate serial number for table rows
 * @param index - Zero-based index of the row
 * @param currentPage - Current page number (1-based)
 * @param pageSize - Number of items per page (default 20)
 * @returns Serial number for display
 */
export function calculateSerialNumber(
    index: number,
    currentPage: number,
    pageSize: number = 20
): number {
    return (currentPage - 1) * pageSize + index + 1;
}

/**
 * Validate date range
 * Ensures from date is not after to date
 * Ensures dates are not in the future
 * @param fromDate - Start date
 * @param toDate - End date
 * @returns Error message or null if valid
 */
export function validateDateRange(
    fromDate: Date | undefined,
    toDate: Date | undefined
): string | null {
    const today = new Date();
    today.setHours(23, 59, 59, 999); // End of today

    if (fromDate && toDate && fromDate > toDate) {
        return "From Date cannot be after To Date";
    }

    if (fromDate && fromDate > today) {
        return "From Date cannot be in the future";
    }

    if (toDate && toDate > today) {
        return "To Date cannot be in the future";
    }

    return null;
}

/**
 * Check if agent has dedicated locations
 * @param agent - Agent item
 * @returns Boolean indicating if dedicated locations exist
 */
export function hasDedicatedLocations(agent: AgentItem): boolean {
    return !!(agent.dedicated_location && agent.dedicated_location.length > 0);
}

/**
 * Check if any filter is applied
 * Used to enable/disable search button
 * @param search - Search text
 * @param fromDate - From date
 * @param toDate - To date
 * @param role - Selected role
 * @param groupName - Selected group
 * @returns Boolean indicating if any filter is set
 */
export function hasActiveFilters(
    search: string,
    fromDate: Date | undefined,
    toDate: Date | undefined,
    role: string,
    groupName: string
): boolean {
    return !!(
        search.trim() ||
        fromDate ||
        toDate ||
        role ||
        groupName
    );
}

/**
 * Capitalizes first letter of a string and normalizes to lowercase
 */
export function capitalizeFirstLetter(str: string | null | undefined): string {
    if (!str || typeof str !== "string") return "";
    const trimmed = str.trim();
    return trimmed.length === 0 ? "" : trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
}



 //Get fieldAgentLabel from cookies
 //returns fieldAgentLabel value from cookies, or undefined if not found
export const getFieldAgentLabel = (): string | undefined => {
    try {
        return getPreferenceCookie("fieldAgentLabel");
    } catch {
        return undefined;
    }
};

// ========================================================================
// PHONE NUMBER VALIDATION
// ========================================================================
/**
 * Validates phone number input
 * - Only allows digits (0-9)
 * - Minimum 7 digits, Maximum 15 digits
 * - Trims leading/trailing spaces
 * - Rejects any non-digit characters
 * @param value - Phone number string to validate
 * @returns Error message or null if valid
 */
export function validatePhoneNumber(value: string): string | null {
    const trimmed = value.trim();
    
    // Only allow digits
    if (!/^\d*$/.test(trimmed)) {
        return "Phone number must contain only digits (0-9)";
    }
    
    // Check length constraints
    if (trimmed.length > 0 && trimmed.length < 7) {
        return "Phone number must be at least 7 digits";
    }
    if (trimmed.length > 15) {
        return "Phone number must not exceed 15 digits";
    }
    
    return null;
}

/**
 * Handles phone number input change
 * - Removes any non-digit characters automatically
 * - Prevents invalid characters, spaces, hyphens, parentheses, etc.
 * - Validates input
 * @param value - Raw input value
 * @returns Object with digitsOnly and error state
 */
export function processPhoneNumberInput(value: string): { digitsOnly: string; error: string | null } {
    // Remove any non-digit characters automatically
    const digitsOnly = value.replace(/\D/g, "");
    
    // Validate and get error state
    const error = validatePhoneNumber(digitsOnly);
    
    return { digitsOnly, error };
}
