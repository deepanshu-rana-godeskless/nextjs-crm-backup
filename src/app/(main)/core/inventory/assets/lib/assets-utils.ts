import type { ActivityDetail } from "../types/assets";

// ============================================================================
// SERIAL NUMBER HELPER
// ============================================================================

/**
 * Calculate display serial number for a paginated table row.
 */
export function calculateSerialNumber(
    currentPage: number,
    rowIndex: number,
    pageSize = 20
): number {
    return (currentPage - 1) * pageSize + rowIndex + 1;
}

// ============================================================================
// ASSET STATUS OPTIONS
// ============================================================================

/** Options shown in the header "Select Status" combo box */
export const ASSET_STATUS_OPTIONS = [
    { value: "Deployed", label: "Deployed" },
    { value: "Faulty", label: "Faulty" },
    { value: "End of Life", label: "End of Life" },
    { value: "In-repair", label: "Under Repair" },
] as const;

/** Options shown in the "Update Status" dialog combo box */
export const CURRENT_STATUS_LIST = [
    { value: "Faulty", label: "Faulty" },
    { value: "End of Life", label: "End of Life" },
    { value: "In-repair", label: "Under Repair" },
] as const;

// ============================================================================
// ACTIVITY DETAIL FORMATTER
// ============================================================================

/**
 * Extract non-empty key-value pairs from an activity_details object
 * and return them as an array of { label, value } for rendering.
 */
export function formatActivityDetails(
    details: ActivityDetail
): { label: string; value: string }[] {
    const labelMap: Record<keyof ActivityDetail, string> = {
        inv_asset: "Asset",
        moved_from: "Moved From",
        moved_to: "Moved To",
        deployed_to: "Deployed To",
        location: "Location",
    };

    return (Object.entries(details) as [keyof ActivityDetail, string][])
        .filter(([, value]) => value !== "" && value != null)
        .map(([key, value]) => ({
            label: labelMap[key] || key,
            value,
        }));
}
