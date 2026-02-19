/**
 * Types for the Warehouse Manager - My Warehouses module
 */

export interface Warehouse {
    id: number;
    name: string;
    location: string;
    address: string;
    totalInventory: number;
    status: "active" | "inactive";
    managerId: number;
    createdAt: string;
    updatedAt: string;
}

export interface WarehousesListResponse {
    status: boolean;
    data: Record<string, any>;
    error: Record<string, unknown>;
}

export interface WarehouseStockSummary {
    total_total_stock: number;
    total_in_stock: number;
    total_in_transit: number;
    all_warehouse_count: number;
    my_warehouse_count: number;
}

export interface WarehouseStock {
    id: number;
    name: string;
    serial_no: string;
    asset_code: string;
    status?: string;
    quantity?: number;
    category?: string;
}
