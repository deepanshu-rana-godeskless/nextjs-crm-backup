"use client";

import { ColumnDef } from "@tanstack/react-table";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ProductAssetDetailRow } from "../../types/product-catalog";

/**
 * Column definitions for the product asset details data table shown in the drawer.
 * Columns: Sr.No, Asset Code, Name, Status, Location, Total Quantity,
 *          Available Quantity, Child Assets (expandable)
 */
export const productDetailColumns = (): ColumnDef<ProductAssetDetailRow>[] => [
    // ========================================================================
    // Sr.No
    // ========================================================================
    {
        accessorKey: "srNo",
        header: "Sr.No",
        cell: ({ row }) => (
            <div className="text-sm font-medium tabular-nums">
                {row.original.srNo}
            </div>
        ),
        enableSorting: false,
        size: 60,
    },

    // ========================================================================
    // Asset Code
    // ========================================================================
    {
        accessorKey: "asset_code",
        header: "Asset Code",
        cell: ({ row }) => (
            <div className="text-sm font-medium">
                {row.original.asset_code || "-"}
            </div>
        ),
    },

    // ========================================================================
    // Name
    // ========================================================================
    {
        accessorKey: "name",
        header: "Name",
        cell: ({ row }) => (
            <div className="text-sm font-medium truncate max-w-[180px]">
                {row.original.name || "-"}
            </div>
        ),
    },

    // ========================================================================
    // Status
    // ========================================================================
    {
        accessorKey: "asset_status",
        header: "Status",
        cell: ({ row }) => (
            <div className="text-sm text-foreground">
                {row.original.asset_status || "-"}
            </div>
        ),
    },

    // ========================================================================
    // Location (line-wrap, restricted width)
    // ========================================================================
    {
        accessorKey: "asset_location",
        header: "Location",
        cell: ({ row }) => (
            <div
                className="text-sm text-foreground whitespace-normal break-words w-[160px]"
                title={row.original.asset_location || "-"}
            >
                {row.original.asset_location || "-"}
            </div>
        ),
        size: 160,
        maxSize: 180,
    },

    // ========================================================================
    // Total Quantity
    // ========================================================================
    {
        accessorKey: "asset_quantity",
        header: "Total Quantity",
        cell: ({ row }) => (
            <div className="text-sm font-medium tabular-nums">
                {row.original.asset_quantity ?? "-"}
            </div>
        ),
        size: 100,
    },

    // ========================================================================
    // Available Quantity
    // ========================================================================
    {
        accessorKey: "available_quantity",
        header: "Available Quantity",
        cell: ({ row }) => (
            <div className="text-sm font-medium tabular-nums">
                {row.original.available_quantity ?? "-"}
            </div>
        ),
        size: 120,
    },

    // ========================================================================
    // Child Assets (expand/collapse)
    // ========================================================================
    {
        id: "child_assets",
        header: "Child Assets",
        cell: ({ row }) => {
            const childAssets = row.original.child_assets;

            if (!childAssets || childAssets.length === 0) {
                return (
                    <span className="text-sm text-muted-foreground">
                        Not Available
                    </span>
                );
            }

            return (
                <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={(e) => {
                        e.stopPropagation();
                        row.toggleExpanded();
                    }}
                    title={row.getIsExpanded() ? "Collapse" : "Expand"}
                >
                    <ChevronDown
                        className={`h-4 w-4 transition-transform duration-200 ${
                            row.getIsExpanded() ? "rotate-180" : ""
                        }`}
                    />
                </Button>
            );
        },
        enableSorting: false,
        size: 100,
    },
];
