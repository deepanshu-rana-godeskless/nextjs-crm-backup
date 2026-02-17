/**
 * Types for the Resource Inventory module
 */

export interface ResourceInventoryItem {
    id: number;
    resourceId: number;
    resourceName: string;
    resourceType: string;
    totalQuantity: number;
    availableQuantity: number;
    assignedQuantity: number;
    maintenanceQuantity: number;
    reservedQuantity: number;
    unit: string;
    minimumRequired: number;
    replenishmentThreshold: number;
    locations: ResourceLocationCount[];
    lastUpdated: string;
}

export interface ResourceLocationCount {
    location: string;
    quantity: number;
    condition: 'excellent' | 'good' | 'fair' | 'poor';
}

export interface ResourceInventoryMovement {
    id: number;
    resourceId: number;
    movementType: 'received' | 'assigned' | 'returned' | 'maintenance' | 'disposed';
    quantity: number;
    fromLocation?: string;
    toLocation?: string;
    assignedTo?: string;
    reason: string;
    timestamp: string;
    recordedBy: string;
}

export interface ResourceInventoryFilters {
    search?: string;
    resourceType?: string;
    location?: string;
    status?: 'available' | 'low-stock' | 'critical' | 'out-of-stock';
}