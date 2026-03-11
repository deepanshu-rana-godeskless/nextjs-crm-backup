import type { ActivityDetail } from "../types/stock";

// ============================================================================
// SERIAL NUMBER HELPER
// ============================================================================

export function calculateSerialNumber(
    currentPage: number,
    rowIndex: number,
    pageSize = 20
): number {
    return (currentPage - 1) * pageSize + rowIndex + 1;
}

// ============================================================================
// HEADER SEARCH STATUS OPTIONS (7 values)
// ============================================================================

export const STOCK_SEARCH_STATUS_OPTIONS = [
    { value: "Idle", label: "Idle" },
    { value: "Ready to Deploy", label: "Ready to Deploy" },
    { value: "Checked-in", label: "Checked-in" },
    { value: "Faulty", label: "Faulty" },
    { value: "End of Life", label: "End of Life" },
    { value: "In Transit", label: "In Transit" },
    { value: "In-repair", label: "Under Repair" },
] as const;

// ============================================================================
// UPDATE STATUS DIALOG OPTIONS (3 values)
// ============================================================================

export const STOCK_CURRENT_STATUS_LIST = [
    { value: "Faulty", label: "Faulty" },
    { value: "End of Life", label: "End of Life" },
    { value: "In-repair", label: "Under Repair" },
] as const;

// ============================================================================
// ACTIVITY DETAIL FORMATTER
// ============================================================================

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
