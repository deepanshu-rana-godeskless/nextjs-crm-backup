/**
 * Types for the Warehouse Manager - My Warehouses module
 */

export interface WarehouseDetails {
    warehouse_id: number;
    warehouse_name: string;
    managers: Manager[];
    resource_id: string;
    location: string;
    total_stock: number;
    in_stock: number;
    in_transit_count: number;
    stockPercent: number;
}

export interface Manager {
    manager_id: number;
    manager_name: string;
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
    no?: number;
    name: string;
    serial_no: string;
    asset_code: string;
    status?: string;
    quantity?: number;
    category?: string;
}
