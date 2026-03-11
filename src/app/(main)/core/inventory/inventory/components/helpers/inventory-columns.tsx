"use client";

import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Edit, Ban } from "lucide-react";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import {
    getQuantityDisplay,
    formatPurchaseCost,
} from "../../lib/inventory-utils";
import type { InventoryItemRow } from "../../types/inventory";

/**
 * Define columns for the inventory data table
 * Columns: Sr.No, Name, Asset Code, Serial Number, Type, Assigned To,
 * Total Quantity, Available Quantity, Location, End of Life, Purchase Cost, Source, Actions
 */
export const inventoryColumns = (
    invThirdPartySync: boolean,
    isWarehouseManager: boolean = false,
    meta?: Record<string, any>
): ColumnDef<InventoryItemRow>[] => [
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
    // Name Column
    // ====================================================================
    {
        accessorKey: "name",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Name" className="justify-center" />
        ),
        cell: ({ row }) => (
            <div className="text-sm font-medium max-w-[160px] break-words whitespace-normal leading-snug text-center mx-auto" title={row.original.name}>
                {row.original.name}
            </div>
        ),
        enableHiding: false,
    },

    // ====================================================================
    // Asset Code Column
    // ====================================================================
    {
        accessorKey: "asset_code",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Asset Code" className="justify-center" />
        ),
        cell: ({ row }) => (
            <div className="text-sm text-foreground max-w-[120px] break-words whitespace-normal leading-snug text-center mx-auto" title={row.original.asset_code}>
                {row.original.asset_code || "-"}
            </div>
        ),
    },

    // ====================================================================
    // Serial Number Column
    // ====================================================================
    {
        accessorKey: "serial_no",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Serial Number" className="justify-center" />
        ),
        cell: ({ row }) => (
            <div className="text-sm text-foreground max-w-[120px] break-words whitespace-normal leading-snug text-center mx-auto" title={row.original.serial_no}>
                {row.original.serial_no || "-"}
            </div>
        ),
    },

    // ====================================================================
    // Type Column (inv_asset_type[0].name)
    // ====================================================================
    {
        id: "type",
        accessorFn: (row) => row.inv_asset_type?.[0]?.name || "-",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Type" className="justify-center" />
        ),
        cell: ({ row }) => {
            const typeName = row.original.inv_asset_type?.[0]?.name;
            return (
                <div className="flex justify-center">
                    {typeName ? (
                        <Badge variant="outline" className="text-xs capitalize">
                            {typeName}
                        </Badge>
                    ) : (
                        <span className="text-muted-foreground text-sm">-</span>
                    )}
                </div>
            );
        },
    },

    // ====================================================================
    // Assigned To Column (checked_out_to)
    // ====================================================================
    {
        accessorKey: "checked_out_to",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Assigned To" className="justify-center" />
        ),
        cell: ({ row }) => (
            <div className="text-sm text-foreground max-w-[140px] break-words whitespace-normal leading-snug text-center mx-auto" title={row.original.checked_out_to || "-"}>
                {row.original.checked_out_to || "-"}
            </div>
        ),
    },

    // ====================================================================
    // Total Quantity Column (only Consumable)
    // ====================================================================
    {
        id: "total_quantity",
        accessorFn: (row) => row.asset_quantity,
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Total Quantity" className="justify-center" />
        ),
        cell: ({ row }) => (
            <div className="text-sm text-foreground tabular-nums text-center leading-snug">
                {getQuantityDisplay(row.original.root_asset_type_name, row.original.asset_quantity)}
            </div>
        ),
    },

    // ====================================================================
    // Available Quantity Column (only Consumable)
    // ====================================================================
    {
        id: "available_quantity",
        accessorFn: (row) => row.available_quantity,
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Available Quantity" className="justify-center" />
        ),
        cell: ({ row }) => (
            <div className="text-sm text-foreground tabular-nums text-center leading-snug">
                {getQuantityDisplay(row.original.root_asset_type_name, row.original.available_quantity)}
            </div>
        ),
    },

    // ====================================================================
    // Location Column
    // ====================================================================
    {
        accessorKey: "asset_location",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Location" className="justify-center" />
        ),
        cell: ({ row }) => (
            <div className="text-sm text-foreground max-w-[160px] break-words whitespace-normal leading-snug text-center mx-auto" title={row.original.asset_location || "-"}>
                {row.original.asset_location || "-"}
            </div>
        ),
    },

    // ====================================================================
    // End of Life Column (only visible if inventory_third_party_sync)
    // ====================================================================
    {
        accessorKey: "end_of_life",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="End of Life" className="justify-center" />
        ),
        cell: ({ row }) => (
            <div className="text-sm text-foreground break-words whitespace-normal leading-snug text-center">
                {row.original.end_of_life || "-"}
            </div>
        ),
        enableHiding: true,
    },

    // ====================================================================
    // Purchase Cost Column
    // ====================================================================
    {
        accessorKey: "purchase_cost",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Purchase Cost" className="justify-center" />
        ),
        cell: ({ row }) => (
            <div className="text-sm text-foreground tabular-nums text-center leading-snug">
                {formatPurchaseCost(row.original.purchase_cost)}
            </div>
        ),
    },

    // ====================================================================
    // Source Column
    // ====================================================================
    {
        accessorKey: "source",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Source" className="justify-center" />
        ),
        cell: ({ row }) => {
            const source = row.original.source;
            return (
                <div className="flex justify-center">
                    {source ? (
                        <Badge variant="outline" className="text-xs capitalize">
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

    // ====================================================================
    // Actions Column (excluded entirely if invThirdPartySync or isWarehouseManager)
    // ====================================================================
    ...(!invThirdPartySync && !isWarehouseManager? [
              {
                  id: "actions",
                  header: "Actions",
                  cell: ({ row, table }: { row: any; table: any }) => {
                      const handleEdit = () => {
                          const onEdit = (table.options.meta as any)?.onEdit;
                          if (onEdit) {
                              onEdit(row.original);
                          }
                      };

                      const status = row.original.asset_status;
                      const canEdit = status === "Idle" || status === "Checked-in";

                      return (
                          <div className="flex items-center justify-center gap-2">
                              {canEdit ? (
                                  <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-8 w-8 hover:bg-gray-100 cursor-pointer"
                                      onClick={(e) => {
                                          e.stopPropagation();
                                          handleEdit();
                                      }}
                                      title="Edit inventory"
                                  >
                                      <Edit className="h-4 w-4 text-foreground" />
                                  </Button>
                              ) : (
                                  <TooltipProvider>
                                      <Tooltip>
                                          <TooltipTrigger asChild>
                                              <span
                                                  className="inline-flex items-center justify-center h-8 w-8 cursor-not-allowed"
                                                  onClick={(e) => e.stopPropagation()}
                                              >
                                                  <Ban className="h-4 w-4 text-muted-foreground" />
                                              </span>
                                          </TooltipTrigger>
                                          <TooltipContent>
                                              <p>You can only edit inventories whose status is either Idle or Checked-in</p>
                                          </TooltipContent>
                                      </Tooltip>
                                  </TooltipProvider>
                              )}
                          </div>
                      );
                  },
                  enableSorting: false,
                  enableHiding: true,
              } as ColumnDef<InventoryItemRow>,
          ]
        : []),
];
