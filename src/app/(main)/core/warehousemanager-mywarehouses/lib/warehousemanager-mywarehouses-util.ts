/**
 * Warehouse Manager - My Warehouses - Lib utilities
 * Add helper/utility functions specific to My Warehouses here.
 */
export const ALL_COLUMNS = [
    { key: "no", label: "No." },
    { key: "name", label: "Name" },
    { key: "serial_no", label: "Serial No." },
    { key: "asset_code", label: "Code" },
    { key: "status", label: "Status" },
    { key: "quantity", label: "Quantity" },
    { key: "category", label: "Inventory Type" },
];

export const getInitials = (name: string) => {
    return name
        .split(" ")
        .map((word) => word[0])
        .join("")
        .toUpperCase();
}