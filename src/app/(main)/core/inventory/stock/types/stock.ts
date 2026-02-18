/**
 * Types for the Stock module
 */

export interface StockLevel {
    id: number;
    productId: number;
    productName: string;
    sku: string;
    location: string;
    currentStock: number;
    minimumThreshold: number;
    maximumThreshold: number;
    unitOfMeasure: string;
    averageConsumption: number;
    reorderPoint: number;
    reorderQuantity: number;
    lastRestocked: string;
    stockValue: number;
    status: 'healthy' | 'low' | 'critical' | 'overstock';
}

export interface StockMovement {
    id: number;
    productId: number;
    type: 'in' | 'out' | 'adjustment';
    quantity: number;
    reason: string;
    reference?: string;
    timestamp: string;
    user: string;
}

export interface StockFilters {
    search?: string;
    location?: string;
    status?: StockLevel['status'];
    category?: string;
}