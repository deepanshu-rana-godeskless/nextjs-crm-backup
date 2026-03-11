"use client";

import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Edit, Trash2 } from "lucide-react";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { Button } from "@/components/ui/button";
import type { ProductCatalogRow } from "../../types/product-catalog";

/**
 * Define columns for the product catalog data table
 * Columns: Sr.No, Product ID, Product Name, Inventory Type,
 *           FreshService Product ID (conditional), Actions (conditional)
 */
export const productCatalogColumns = (
    invThirdPartySync: boolean,
    isWarehouseManager: boolean,
    meta?: Record<string, any>
): ColumnDef<ProductCatalogRow>[] => {
    const hideActions = invThirdPartySync || isWarehouseManager;

    const columns: ColumnDef<ProductCatalogRow>[] = [
        // ====================================================================
        // Sr.No Column
        // ====================================================================
        {
            accessorKey: "srNo",
            header: () => <div className="text-center font-semibold">Sr.No</div>,
            cell: ({ row }) => (
                <div className="text-sm font-medium tabular-nums text-center">
                    {row.original.srNo}
                </div>
            ),
            enableSorting: false,
            enableHiding: false,
            size: 60,
        },

        // ====================================================================
        // Product ID Column
        // ====================================================================
        {
            accessorKey: "id",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title="Product ID" className="justify-center" />
            ),
            cell: ({ row }) => (
                <div className="text-sm font-medium tabular-nums text-center">
                    {row.original.id}
                </div>
            ),
            enableHiding: false,
            size: 100,
        },

        // ====================================================================
        // Product Name Column
        // ====================================================================
        {
            accessorKey: "product_name",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title="Product Name" className="justify-center" />
            ),
            cell: ({ row }) => (
                <div className="truncate text-sm font-medium max-w-[220px] text-center mx-auto">
                    {row.original.product_name}
                </div>
            ),
            enableHiding: false,
        },

        // ====================================================================
        // Description Column
        // ====================================================================
        {
            accessorKey: "description",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title="Description" className="justify-center" />
            ),
            cell: ({ row }) => (
                <div className="text-sm text-muted-foreground whitespace-normal break-words max-w-[200px] text-center mx-auto">
                    {row.original.description || "-"}
                </div>
            ),
            size: 100,
            minSize: 80,
            maxSize: 120,
            enableSorting: false,
        }
        ,

        // ====================================================================
        // Inventory Type Column
        // ====================================================================
        {
            accessorKey: "inv_asset_type__name",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title="Inventory Type" className="justify-center" />
            ),
            cell: ({ row }) => (
                <div className="text-sm text-foreground text-center">
                    {row.original.inv_asset_type__name || "-"}
                </div>
            ),
            enableSorting: false,
        },
    ];

    // ========================================================================
    // FreshService Product ID Column (only visible when invThirdPartySync is true)
    // ========================================================================
    if (invThirdPartySync) {
        columns.push({
            accessorKey: "fs_product_catalog_id",
            header: ({ column }) => (
                <DataTableColumnHeader
                    column={column}
                    title="FreshService Product ID"
                    className="justify-center"
                />
            ),
            cell: ({ row }) => (
                <div className="text-sm text-foreground tabular-nums text-center">
                    {row.original.fs_product_catalog_id ?? "-"}
                </div>
            ),
        });
    }

    // ========================================================================
    // Actions Column (hidden when invThirdPartySync || isWarehouseManager)
    // ========================================================================
    if (!hideActions) {
        columns.push({
            id: "actions",
            header: () => <div className="text-center font-semibold">Actions</div>,
            cell: ({ row, table }) => {
                const handleEdit = (e: React.MouseEvent) => {
                    e.stopPropagation();
                    const onEdit = (table.options.meta as any)?.onEdit;
                    if (onEdit) onEdit(row.original);
                };

                const handleDelete = (e: React.MouseEvent) => {
                    e.stopPropagation();
                    const onDelete = (table.options.meta as any)?.onDelete;
                    if (onDelete) onDelete(row.original);
                };

                return (
                    <div className="flex items-center justify-center gap-2">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 hover:bg-muted cursor-pointer"
                            onClick={handleEdit}
                            title="Edit product"
                        >
                            <Edit className="h-4 w-4 text-foreground" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 hover:bg-destructive/10 cursor-pointer"
                            onClick={handleDelete}
                            title="Delete product"
                        >
                            <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                    </div>
                );
            },
            enableSorting: false,
            enableHiding: false,
        });
    }

    return columns;
};
