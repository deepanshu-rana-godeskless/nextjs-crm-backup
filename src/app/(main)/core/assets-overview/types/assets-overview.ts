/**
 * Types for the Assets Overview module
 */

export type AssetTab = "all" | "consumables" | "hardware";

export type AssetStatus = "Available" | "Unavailable" | "Maintenance";

export type AssetType = "Hardware" | "Consumable";

export interface AssetInventoryRow {
    id: number;
    name: string;
    image: string;
    address: string;
    ownerName: string;
    ownerAvatar: string;
    type: AssetType;
    status: AssetStatus;
}

export interface AssetLifecycleDataPoint {
    month: string;
    idle: number;
    active: number;
    maintenance: number;
}

export interface AssetMapMarker {
    id: string;
    name: string;
    lat: number;
    lng: number;
    value: number;
    color: string;
}

export interface AssetFeaturedLocation {
    name: string;
    address: string;
    image: string;
    warehouses: number;
    items: number;
    distance: string;
}

export interface StatCardData {
    title: string;
    subtitle: string;
    value: number;
    change: string;
    changeType: "positive" | "negative";
    sparklineData: number[];
}

export interface AssetsOverviewFilters {
    tab: AssetTab;
    dateFrom: string;
    dateTo: string;
    searchQuery: string;
}