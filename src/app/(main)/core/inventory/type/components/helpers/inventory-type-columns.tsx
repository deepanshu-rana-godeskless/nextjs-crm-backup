"use client";

import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Edit } from "lucide-react";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    formatInventoryTypeDate,
    getActionVisibility,
} from "../../lib/inventory-type-utils";
import type { InventoryTypeRow } from "../../types/inventory-type";

/**
 * Define columns for the inventory type data table
 * Columns: Sr.No, Name, Description (conditional), Parent Type (conditional), Source, Created At, Updated At, Actions (conditional)
 */
export const inventoryTypeColumns = (
    invThirdPartySync: boolean,
    isWarehouseManager: boolean = false,
    meta?: Record<string, any>
): ColumnDef<InventoryTypeRow>[] => [
        // ============================================================================
        // Sr.No Column (Serial Number)
        // ============================================================================
        {
            accessorKey: "srNo",
            header: "Sr.No",
            cell: ({ row }) => (
                <div className="text-sm font-medium tabular-nums text-center">
                    {row.original.srNo}
                </div>
            ),
            enableSorting: false,
            enableHiding: false,
            size: 60,
        },

        // ============================================================================
        // Name Column
        // ============================================================================
        {
            accessorKey: "name",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title="Name" className="justify-center" />
            ),
            cell: ({ row }) => (
                <div className="truncate block text-sm font-medium max-w-[180px] text-center mx-auto">
                    {row.original.name}
                </div>
            ),
            enableHiding: false,
        },

        // ============================================================================
        // Description Column (Hidden if invThirdPartySync is true)
        // ============================================================================
        {
            accessorKey: "description",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title="Description" className="justify-center" />
            ),
            cell: ({ row }) => {
                const description = row.original.description;

                return (
                    <div
                        className="text-sm text-foreground whitespace-normal break-words w-[140px] text-center mx-auto"
                        title={description || "-"}
                    >
                        {description ? (
                            <p className="line-clamp-5 break-words">{description}</p>
                        ) : (
                            <span className="text-muted-foreground">-</span>
                        )}
                    </div>
                );
            },
            enableSorting: false,
            enableHiding: true,
            size: 100,
            maxSize: 210,
            ...(invThirdPartySync && { enableColumnFilter: false }),
        },


        // ============================================================================
        // Parent Type Column (Visible only if invThirdPartySync is true)
        // ============================================================================
        {
            accessorKey: "root_asset_type_name",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title="Parent Type" />
            ),
            cell: ({ row }) => (
                <div className="text-sm text-foreground max-w-[150px] text-center">
                    {row.original.root_asset_type_name}
                </div>
            ),
            // Column is visible only if invThirdPartySync is true
            enableHiding: true,
        },

        // ============================================================================
        // Source Column
        // ============================================================================
        {
            accessorKey: "source",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title="Source" />
            ),
            cell: ({ row }) => {
                const source = row.original.source;

                return (
                    <div className="flex justify-center">
                        {source ? (
                            <Badge variant="outline" className="text-sm capitalize">
                                {source}
                            </Badge>
                        ) : (
                            <span className="text-muted-foreground text-sm">-</span>
                        )}
                    </div>
                );
            },
            enableSorting: false,
        },

        // ============================================================================
        // Created At Column
        // ============================================================================
        {
            accessorKey: "created_at",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title="Created At" className="justify-center" />
            ),
            cell: ({ row }) => {
                const createdAt = row.original.created_at;
                const formatted = formatInventoryTypeDate(createdAt);
                return <div className="text-sm text-foreground text-center">{formatted}</div>;
            },
        },

        // ============================================================================
        // Updated At Column
        // ============================================================================
        {
            accessorKey: "updated_at",
            header: ({ column }) => (
                <DataTableColumnHeader column={column} title="Last Updated At" className="justify-center" />
            ),
            cell: ({ row }) => {
                const updatedAt = row.original.updated_at;
                const formatted = formatInventoryTypeDate(updatedAt);
                return <div className="text-sm text-foreground text-center">{formatted}</div>;
            },
        },

        // ============================================================================
        // Actions Column (Conditional - visible if fw_asset_type_id is null/false OR source === 'GoDeskless', hidden if invThirdPartySync or isWarehouseManager)
        // ============================================================================
        {
            id: "actions",
            header: "Actions",
            cell: ({ row, table }) => {
                const isActionVisible = getActionVisibility(
                    row.original.fw_asset_type_id,
                    row.original.source,
                    invThirdPartySync,
                    isWarehouseManager
                );

                if (!isActionVisible) {
                    return null;
                }

                const handleEdit = () => {
                    const onEdit = (table.options.meta as any)?.onEdit;
                    if (onEdit) {
                        onEdit(row.original);
                    }
                };

                return (
                    <div className="flex items-center justify-center gap-2">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 hover:bg-gray-100 cursor-pointer"
                            onClick={handleEdit}
                            title="Edit inventory type"
                        >
                            <Edit className="h-4 w-4 text-foreground" />
                        </Button>
                    </div>
                );
            },
            enableSorting: false,
            enableHiding: true,
        },
    ];
