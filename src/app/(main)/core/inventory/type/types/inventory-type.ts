/**
 * Types for the Inventory Type module
 */

export interface InventoryType {
    id: number;
    name: string;
    description: string;
    category: string;
    isActive: boolean;
}

export interface InventoryTypeFilters {
    search?: string;
    category?: string;
    status?: 'active' | 'inactive' | 'all';
}