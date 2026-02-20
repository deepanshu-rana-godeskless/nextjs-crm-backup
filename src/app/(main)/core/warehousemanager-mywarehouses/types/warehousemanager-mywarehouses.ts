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

export interface MyWarehousesFilters {
    search?: string;
    status?: "active" | "inactive" | "all";
    page?: number;
    pageSize?: number;
}

export interface MyWarehousesResponse {
    warehouses: Warehouse[];
    total: number;
    page: number;
    pageSize: number;
}
