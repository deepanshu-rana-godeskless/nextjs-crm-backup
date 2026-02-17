/**
 * Types for the Assets module
 */

export interface Asset {
    id: number;
    assetTag: string;
    name: string;
    category: string;
    description?: string;
    serialNumber?: string;
    purchaseDate: string;
    purchasePrice: number;
    currentValue: number;
    condition: 'excellent' | 'good' | 'fair' | 'poor' | 'unusable';
    location: string;
    assignedTo?: string;
    status: 'active' | 'inactive' | 'maintenance' | 'disposed';
}

export interface AssetFilters {
    search?: string;
    category?: string;
    status?: Asset['status'];
    condition?: Asset['condition'];
    location?: string;
}