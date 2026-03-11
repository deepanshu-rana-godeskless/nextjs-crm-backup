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
                header: () => <div className="text-center font-semibold">Sr. No</div>,
                cell: ({ row }) => (
                    <div className="text-sm font-medium tabular-nums text-center">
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
                header: () => <div className="text-center font-semibold">Name</div>,
                accessorFn: (row) => row.inv_asset.name,
                cell: ({ row }) => (
                    <div
                        className="text-sm font-medium max-w-[160px] break-words whitespace-normal leading-snug text-center mx-auto"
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
                header: () => <div className="text-center font-semibold">Serial No.</div>,
                accessorFn: (row) => row.inv_asset.serial_no,
                cell: ({ row }) => (
                    <div className="text-sm max-w-[60px] break-words whitespace-normal leading-snug text-center mx-auto">
                        {row.original.inv_asset.serial_no || "-"}
                    </div>
                ),
            },

            // ================================================================
            // 4. Inventory Type
            // ================================================================
            {
                id: "inv_type",
                header: () => <div className="text-center font-semibold">Inventory Type</div>,
                accessorFn: (row) => row.inv_asset.inv_asset_type?.[0]?.name,
                cell: ({ row }) => {
                    const typeName =
                        row.original.inv_asset.inv_asset_type?.[0]?.name;
                    return (
                        <div className="flex justify-center">
                            {typeName ? (
                                <Badge variant="outline" className="text-xs capitalize whitespace-normal break-words max-w-[80px] text-center">
                                    {typeName}
                                </Badge>
                            ) : (
                                <span className="text-muted-foreground text-sm">-</span>
                            )}
                        </div>
                    );
                },
            },

            // ================================================================
            // 5. Current Status + pencil edit icon
            //    Pencil shown when: !invThirdPartySync && !isConsumable
            // ================================================================
            {
                accessorKey: "current_status",
                header: () => <div className="text-center font-semibold">Current Status</div>,
                cell: ({ row }) => {
                    const stock = row.original;
                    const status = stock.current_status;
                    const isConsumable =
                        stock.inv_asset.root_asset_type_name === "Consumable";
                    const showEdit = !invThirdPartySync && !isConsumable;

                    return (
                        <div className="flex items-center justify-center gap-2">
                            <Badge variant={getStatusVariant(status)} className="w-[110px] justify-center">
                                {status || "-"}
                            </Badge>
                            <div className="w-6 h-6">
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
                        </div>
                    );
                },
            },

            // ================================================================
            // 6. Location
            // ================================================================
            {
                accessorKey: "req_location",
                header: () => <div className="text-center font-semibold">Location</div>,
                cell: ({ row }) => (
                    <div
                        className="text-sm max-w-[70px] break-words whitespace-normal leading-snug text-center mx-auto"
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
                header: () => <div className="text-center font-semibold">Total Qty</div>,
                cell: ({ row }) => {
                    const stock = row.original;
                    const isConsumable =
                        stock.inv_asset.root_asset_type_name === "Consumable";
                    return (
                        <div className="text-sm tabular-nums text-center">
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
                header: () => <div className="text-center font-semibold">Available Qty</div>,
                cell: ({ row }) => {
                    const stock = row.original;
                    const isConsumable =
                        stock.inv_asset.root_asset_type_name === "Consumable";
                    return (
                        <div className="text-sm tabular-nums text-center">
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
                      header: () => <div className="text-center font-semibold">End of Life</div>,
                      accessorFn: (row: StockItemRow) =>
                          row.inv_asset.end_of_life,
                      cell: ({ row }: { row: any }) => (
                          <div className="text-sm text-center leading-snug">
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
                header: () => <div className="text-center font-semibold">Purchase Cost</div>,
                accessorFn: (row) => row.inv_asset.purchase_cost,
                cell: ({ row }) => {
                    const cost = row.original.inv_asset.purchase_cost;
                    return (
                        <div className="text-sm tabular-nums text-center">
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
                header: () => <div className="text-center font-semibold">Source</div>,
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
            },
        ] as (ColumnDef<StockItemRow> | null)[]
    ).filter(Boolean) as ColumnDef<StockItemRow>[];
