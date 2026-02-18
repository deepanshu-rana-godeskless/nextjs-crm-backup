/**
 * Product Catalog - Utility functions
 */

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
 * Validate product catalog form
 * Name and Inventory Type are required; Description is optional
 * Returns error message if invalid, null if valid
 */
export function validateProductCatalogForm(
    name: string,
    inventoryTypeId: number | null
): string | null {
    if (!name || !name.trim()) {
        return "Product name is required";
    }

    if (name.trim().length > 255) {
        return "Product name cannot exceed 255 characters";
    }

    if (!inventoryTypeId) {
        return "Inventory type is required";
    }

    return null;
}

/**
 * Check if product form has changed (for edit mode)
 * Compares original data with current form values
 */
export function hasProductFormChanged(
    originalName: string,
    originalDescription: string | null | undefined,
    originalInvAssetTypeId: number,
    currentName: string,
    currentDescription: string | null | undefined,
    currentInvAssetTypeId: number | null
): boolean {
    return (
        originalName.trim() !== currentName.trim() ||
        (originalDescription?.trim() || "") !== (currentDescription?.trim() || "") ||
        originalInvAssetTypeId !== currentInvAssetTypeId
    );
}

/**
 * Check if the "Add Product" button or Action column should be hidden
 * Hidden when: invThirdPartySync is true OR isWarehouseManager is true
 */
export function shouldHideActions(
    invThirdPartySync: boolean,
    isWarehouseManager: boolean
): boolean {
    return invThirdPartySync || isWarehouseManager;
}
