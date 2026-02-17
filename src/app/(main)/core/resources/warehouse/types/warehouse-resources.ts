/**
 * Types for the Warehouse Resources module
 */

export interface WarehouseLocation {
    id: number;
    warehouseId: number;
    warehouseName: string;
    locationCode: string;
    zone: string;
    aisle?: string;
    shelf?: string;
    bin?: string;
    coordinates?: {
        x: number;
        y: number;
        z?: number;
    };
    capacity: number;
    currentOccupancy: number;
    locationStatus: 'available' | 'occupied' | 'reserved' | 'maintenance';
}

export interface WarehouseResource {
    id: number;
    resourceId: number;
    resourceName: string;
    warehouseId: number;
    location: WarehouseLocation;
    storageDate: string;
    condition: 'excellent' | 'good' | 'fair' | 'damaged';
    notes?: string;
    lastInspection?: string;
    nextInspection?: string;
}

export interface WarehouseMovement {
    id: number;
    resourceId: number;
    fromLocation: string;
    toLocation: string;
    movementType: 'inbound' | 'outbound' | 'internal';
    timestamp: string;
    movedBy: string;
    reason: string;
}

export interface WarehouseResourceFilters {
    search?: string;
    warehouseId?: number;
    zone?: string;
    condition?: WarehouseResource['condition'];
    locationStatus?: WarehouseLocation['locationStatus'];
}