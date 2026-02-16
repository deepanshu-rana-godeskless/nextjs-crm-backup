/**
 * Types for the Warehouse Manager Dashboard module
 */

export interface WarehouseManagerDashboardStats {
    totalWarehouses: number;
    totalInventoryItems: number;
    pendingDistributions: number;
    lowStockAlerts: number;
}

export interface WarehouseManagerDashboardFilters {
    dateRange?: { from: string; to: string };
    warehouseId?: number;
}
