/**
 * Types for the Inventory module
 */

export interface InventoryItem {
    id: number;
    productId: number;
    productName: string;
    sku: string;
    location: string;
    quantity: number;
    reservedQuantity: number;
    unitCost: number;
    totalValue: number;
    lastRestocked: string;
}

export interface InventoryFilters {
    search?: string;
    location?: string;
    status?: 'in-stock' | 'low-stock' | 'out-of-stock';
    category?: string;
}