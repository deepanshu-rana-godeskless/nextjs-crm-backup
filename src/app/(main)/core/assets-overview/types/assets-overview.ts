/**
 * Types for the Assets Overview module
 */

export interface AssetsSummary {
    totalAssets: number;
    activeAssets: number;
    maintenanceAssets: number;
    retiredAssets: number;
}

export interface AssetsOverviewFilters {
    category?: string;
    status?: string;
    location?: string;
}