/**
 * Utility functions for roles management
 */

/**
 * Calculate serial number for pagination display
 * Formula: (currentPage - 1) * pageSize + index + 1
 */
export function calculateRoleSerialNumber(
    index: number,
    currentPage: number,
    pageSize: number = 20
): number {
    return (currentPage - 1) * pageSize + index + 1;
}

/**
 * Check if a role can be deleted
 * Can delete only if: source === "GoDeskless" AND !is_system_generated
 */
export function canDeleteRole(
    source: string,
    isSystemGenerated: boolean
): boolean {
    return source === "GoDeskless" && !isSystemGenerated;
}

/**
 * Check if a role can be edited
 * Can edit only if: source === "GoDeskless" AND !is_system_generated
 */
export function canEditRole(
    source: string,
    isSystemGenerated: boolean
): boolean {
    return source === "GoDeskless" && !isSystemGenerated;
}
