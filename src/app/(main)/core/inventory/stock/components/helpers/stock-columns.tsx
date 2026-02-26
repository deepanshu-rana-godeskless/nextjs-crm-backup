"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatToIST } from "@/lib/utils";
import type { StockItemRow, StockItem } from "../../types/stock";

// ============================================================================
// STATUS BADGE VARIANT
// ============================================================================

function getStatusVariant(
    status: string
): "default" | "secondary" | "destructive" | "outline" {
    switch (status?.toLowerCase()) {
        case "deployed":
            return "default";
        case "checked-in":
            return "default";
        case "idle":
            return "secondary";
        case "faulty":
            return "destructive";
        case "end of life":
            return "secondary";
        case "in-repair":
            return "outline";
        case "in transit":
            return "outline";
        case "ready to deploy":
            return "outline";
        default:
            return "outline";
    }
}

// ============================================================================
// COLUMN FACTORY
// ============================================================================

interface StockColumnsOptions {
    invThirdPartySync: boolean;
    onEditStatus: (stock: StockItem) => void;
}

export const stockColumns = ({
    invThirdPartySync,
    onEditStatus,
}: StockColumnsOptions): ColumnDef<StockItemRow>[] =>
    (
        [
            // ================================================================
            // 1. Sr. No
            // ================================================================
            {
                accessorKey: "srNo",
                header: "Sr. No",
                cell: ({ row }) => (
                    <div className="text-sm font-medium tabular-nums">
                        {row.original.srNo}
                    </div>
                ),
                enableSorting: false,
                size: 60,
            },

            // ================================================================
            // 2. Name
            // ================================================================
            {
                id: "name",
                header: "Name",
                accessorFn: (row) => row.inv_asset.name,
                cell: ({ row }) => (
                    <div
                        className="text-sm font-medium truncate max-w-[180px]"
                        title={row.original.inv_asset.name}
                    >
                        {row.original.inv_asset.name || "-"}
                    </div>
                ),
            },

            // ================================================================
            // 3. Serial No.
            // ================================================================
            {
                id: "serial_no",
                header: "Serial No.",
                accessorFn: (row) => row.inv_asset.serial_no,
                cell: ({ row }) => (
                    <div className="text-sm">
                        {row.original.inv_asset.serial_no || "-"}
                    </div>
                ),
            },

            // ================================================================
            // 4. Inventory Type
            // ================================================================
            {
                id: "inv_type",
                header: "Inventory Type",
                accessorFn: (row) => row.inv_asset.inv_asset_type?.[0]?.name,
                cell: ({ row }) => {
                    const typeName =
                        row.original.inv_asset.inv_asset_type?.[0]?.name;
                    return typeName ? (
                        <Badge variant="outline" className="text-xs capitalize">
                            {typeName}
                        </Badge>
                    ) : (
                        <span className="text-muted-foreground text-sm">-</span>
                    );
                },
            },

            // ================================================================
            // 5. Current Status + pencil edit icon
            //    Pencil shown when: !invThirdPartySync && !isConsumable
            // ================================================================
            {
                accessorKey: "current_status",
                header: "Current Status",
                cell: ({ row }) => {
                    const stock = row.original;
                    const status = stock.current_status;
                    const isConsumable =
                        stock.inv_asset.root_asset_type_name === "Consumable";
                    const showEdit = !invThirdPartySync && !isConsumable;

                    return (
                        <div className="flex items-center gap-0">
                            <div className="min-w-[90px]">
                                <Badge variant={getStatusVariant(status)}>
                                    {status || "-"}
                                </Badge>
                            </div>
                            {showEdit && (
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 cursor-pointer"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onEditStatus(stock);
                                    }}
                                    title="Change status"
                                >
                                    <Pencil className="h-3.5 w-3.5" />
                                </Button>
                            )}
                        </div>
                    );
                },
            },

            // ================================================================
            // 6. Location
            // ================================================================
            {
                accessorKey: "req_location",
                header: "Location",
                cell: ({ row }) => (
                    <div
                        className="text-sm max-w-[160px] truncate"
                        title={row.original.req_location || "-"}
                    >
                        {row.original.req_location || "-"}
                    </div>
                ),
            },

            // ================================================================
            // 7. Total Qty (Consumable only, else "-")
            // ================================================================
            {
                id: "total_qty",
                header: "Total Qty",
                cell: ({ row }) => {
                    const stock = row.original;
                    const isConsumable =
                        stock.inv_asset.root_asset_type_name === "Consumable";
                    return (
                        <div className="text-sm tabular-nums">
                            {isConsumable
                                ? stock.inv_asset.asset_quantity
                                : "-"}
                        </div>
                    );
                },
                size: 90,
            },

            // ================================================================
            // 8. Available Qty (Consumable only, else "-")
            // ================================================================
            {
                id: "available_qty",
                header: "Available Qty",
                cell: ({ row }) => {
                    const stock = row.original;
                    const isConsumable =
                        stock.inv_asset.root_asset_type_name === "Consumable";
                    return (
                        <div className="text-sm tabular-nums">
                            {isConsumable
                                ? stock.inv_asset.available_quantity
                                : "-"}
                        </div>
                    );
                },
                size: 110,
            },

            // ================================================================
            // 9. End of Life (only when invThirdPartySync === true)
            // ================================================================
            invThirdPartySync
                ? ({
                      id: "end_of_life",
                      header: "End of Life",
                      accessorFn: (row: StockItemRow) =>
                          row.inv_asset.end_of_life,
                      cell: ({ row }: { row: any }) => (
                          <div className="text-sm">
                              {row.original.inv_asset.end_of_life
                                  ? formatToIST(
                                        row.original.inv_asset.end_of_life,
                                        { second: undefined }
                                    )
                                  : "-"}
                          </div>
                      ),
                  } as ColumnDef<StockItemRow>)
                : null,

            // ================================================================
            // 10. Purchase Cost
            // ================================================================
            {
                id: "purchase_cost",
                header: "Purchase Cost",
                accessorFn: (row) => row.inv_asset.purchase_cost,
                cell: ({ row }) => {
                    const cost = row.original.inv_asset.purchase_cost;
                    return (
                        <div className="text-sm tabular-nums">
                            {cost != null ? `${cost.toLocaleString()}` : "-"}
                        </div>
                    );
                },
                size: 120,
            },

            // ================================================================
            // 11. Source
            // ================================================================
            {
                accessorKey: "source",
                header: "Source",
                cell: ({ row }) => {
                    const source = row.original.source;
                    return source ? (
                        <Badge variant="outline" className="text-xs capitalize">
                            {source}
                        </Badge>
                    ) : (
                        <span className="text-muted-foreground text-sm">-</span>
                    );
                },
            },
        ] as (ColumnDef<StockItemRow> | null)[]
    ).filter(Boolean) as ColumnDef<StockItemRow>[];
