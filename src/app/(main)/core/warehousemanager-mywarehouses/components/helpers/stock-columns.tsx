"use client";

import { ColumnDef } from "@tanstack/react-table";
import { WarehouseStock } from "../../types/warehousemanager-mywarehouses";

interface StockColumnsOptions {
    visibleColumns: string[];
}

export const stockColumns = ({
    visibleColumns,
}: StockColumnsOptions): ColumnDef<WarehouseStock>[] => {
    const columns: ColumnDef<WarehouseStock>[] = [];

    if (visibleColumns.includes("no")) {
        columns.push({
            accessorKey: "no",
            header: "No.",
            cell: ({ row }) => (
                <div className="text-center tabular-nums">{row.original.no}</div>
            ),
            size: 70,
            enableSorting: false,
        });
    }

    if (visibleColumns.includes("name")) {
        columns.push({
            accessorKey: "name",
            header: "Name",
            cell: ({ row }) => (
                <div className="text-center">{row.original.name || "-"}</div>
            ),
        });
    }

    if (visibleColumns.includes("serial_no")) {
        columns.push({
            accessorKey: "serial_no",
            header: "Serial No.",
            cell: ({ row }) => (
                <div className="text-center">{row.original.serial_no || "-"}</div>
            ),
        });
    }

    if (visibleColumns.includes("asset_code")) {
        columns.push({
            accessorKey: "asset_code",
            header: "Code",
            cell: ({ row }) => (
                <div className="text-center">{row.original.asset_code || "-"}</div>
            ),
        });
    }

    if (visibleColumns.includes("status")) {
        columns.push({
            accessorKey: "status",
            header: "Status",
            cell: ({ row }) => (
                <div className="text-center">{row.original.status || "-"}</div>
            ),
        });
    }

    if (visibleColumns.includes("quantity")) {
        columns.push({
            accessorKey: "quantity",
            header: "Quantity (Units)",
            cell: ({ row }) => (
                <div className="text-center tabular-nums">
                    {row.original.quantity ?? "-"}
                </div>
            ),
            size: 110,
        });
    }

    if (visibleColumns.includes("category")) {
        columns.push({
            accessorKey: "category",
            header: "Inventory Type",
            cell: ({ row }) => (
                <div className="text-center">{row.original.category || "-"}</div>
            ),
        });
    }

    return columns;
};