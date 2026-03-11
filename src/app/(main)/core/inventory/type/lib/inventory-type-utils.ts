import { formatToIST } from "@/lib/utils";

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

/**
 * Format inventory type date using IST timezone (without seconds)
 */
export function formatInventoryTypeDate(dateString: string | null | undefined): string {
    if (!dateString) return "-";
    try {
        const date = new Date(dateString);
        return date.toLocaleString("en-IN", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "short",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
        });
    } catch {
        return dateString;
    }
}

/**
 * Determine if actions should be visible for a row
 * Actions visible if: fw_asset_type_id is false/null OR source is 'GoDeskless'
 */
export function getActionVisibility(
    fw_asset_type_id: number | null | undefined | boolean,
    source: string | undefined,
    invThirdPartySync: boolean = false,
    isWarehouseManager: boolean = false
): boolean {
    // Hide actions if invThirdPartySync OR isWarehouseManager is true
    if (invThirdPartySync || isWarehouseManager) {
        return false;
    }
    // Otherwise show actions based on fw_asset_type_id and source
    return fw_asset_type_id === null || fw_asset_type_id === undefined || fw_asset_type_id === false || source === "GoDeskless";
}

/**
 * Check if form has changed (for edit mode)
 * Compares original data with current form values
 */
export function hasFormChanged(
    originalName: string,
    originalDescription: string | null | undefined,
    currentName: string,
    currentDescription: string | null | undefined
): boolean {
    return (
        originalName.trim() !== currentName.trim() ||
        (originalDescription?.trim() || "") !== (currentDescription?.trim() || "")
    );
}

/**
 * Validate inventory type form
 * Returns error message if invalid, null if valid
 */
export function validateInventoryTypeForm(
    name: string,
    description?: string
): string | null {
    if (!name || !name.trim()) {
        return "Inventory type name is required";
    }

    if (name.trim().length > 255) {
        return "Name cannot exceed 255 characters";
    }

    if (description && description.length > 1000) {
        return "Description cannot exceed 1000 characters";
    }

    return null;
}
