"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatToIST } from "@/lib/utils";
import type { AssetStockRow, AssetStock } from "../../types/assets";

// ============================================================================
// STATUS BADGE VARIANT
// ============================================================================

function getStatusVariant(
    status: string
): "default" | "secondary" | "destructive" | "outline" {
    switch (status?.toLowerCase()) {
        case "deployed":
            return "default";
        case "faulty":
            return "destructive";
        case "end of life":
            return "secondary";
        case "in-repair":
            return "outline";
        default:
            return "outline";
    }
}

// ============================================================================
// COLUMN FACTORY
// ============================================================================

interface AssetColumnsOptions {
    invThirdPartySync: boolean;
    onEditStatus: (stock: AssetStock) => void;
}

export const assetColumns = ({
    invThirdPartySync,
    onEditStatus,
}: AssetColumnsOptions): ColumnDef<AssetStockRow>[] =>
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
                    <div className="text-sm font-medium max-w-[160px] break-words whitespace-normal leading-snug text-center mx-auto">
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
                    <div className="text-sm max-w-[80px] break-words whitespace-normal leading-snug text-center mx-auto">
                        {row.original.inv_asset.serial_no || "-"}
                    </div>
                ),
            },

            // ================================================================
            // 4. Code (only when invThirdPartySync is false)
            // ================================================================
            !invThirdPartySync
                ? {
                      id: "asset_code",
                      header: () => <div className="text-center font-semibold">Code</div>,
                      accessorFn: (row: AssetStockRow) => row.inv_asset.asset_code,
                      cell: ({ row }: { row: any }) => (
                          <div className="text-sm max-w-[80px] break-words whitespace-normal leading-snug text-center mx-auto">
                              {row.original.inv_asset.asset_code || "-"}
                          </div>
                      ),
                  }
                : null,

            // ================================================================
            // 5. Type
            // ================================================================
            {
                id: "type",
                header: () => <div className="text-center font-semibold">Type</div>,
                accessorFn: (row) => row.inv_asset.root_asset_type_name,
                cell: ({ row }) => (
                    <div className="text-sm max-w-[80px] break-words whitespace-normal leading-snug text-center mx-auto">
                        {row.original.inv_asset.root_asset_type_name || "-"}
                    </div>
                ),
            },

            // ================================================================
            // 6. Current Status
            // ================================================================
            {
                accessorKey: "current_status",
                header: () => <div className="text-center font-semibold">Current Status</div>,
                cell: ({ row }) => {
                    const stock = row.original;
                    const status = stock.current_status;
                    const isConsumable =
                        stock.inv_asset.root_asset_type_name === "Consumable";
                    // Show edit icon only when sync is OFF and asset is NOT consumable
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
            // 7. Assigned To
            // ================================================================
            {
                id: "assigned_to",
                header: () => <div className="text-center font-semibold">Assigned To</div>,
                accessorFn: (row) =>
                    row.checked_out_to?.[0]?.full_name ?? "-",
                cell: ({ row }) => (
                    <div className="text-sm max-w-[140px] break-words whitespace-normal leading-snug text-center mx-auto">
                        {row.original.checked_out_to?.[0]?.full_name || "-"}
                    </div>
                ),
            },

            // ================================================================
            // 8. Total Quantity (only when invThirdPartySync)
            // ================================================================
            invThirdPartySync
                ? {
                      id: "total_quantity",
                      header: () => <div className="text-center font-semibold">Total Quantity</div>,
                      cell: ({ row }: { row: any }) => {
                          const stock = row.original as AssetStockRow;
                          return (
                              <div className="text-sm tabular-nums text-center">
                                  {stock.inv_asset.root_asset_type_name ===
                                  "Consumable"
                                      ? stock.inv_asset.asset_quantity
                                      : "-"}
                              </div>
                          );
                      },
                      size: 110,
                  }
                : null,

            // ================================================================
            // 9. Available Quantity (only when invThirdPartySync)
            // ================================================================
            invThirdPartySync
                ? {
                      id: "available_quantity",
                      header: () => <div className="text-center font-semibold">Available Qty</div>,
                      cell: ({ row }: { row: any }) => {
                          const stock = row.original as AssetStockRow;
                          return (
                              <div className="text-sm tabular-nums text-center">
                                  {stock.inv_asset.root_asset_type_name ===
                                  "Consumable"
                                      ? stock.inv_asset.available_quantity
                                      : "-"}
                              </div>
                          );
                      },
                      size: 110,
                  }
                : null,

            // ================================================================
            // 10. End of Life (only when invThirdPartySync)
            // ================================================================
            invThirdPartySync
                ? {
                      id: "end_of_life",
                      header: () => <div className="text-center font-semibold">End of Life</div>,
                      cell: ({ row }: { row: any }) => {
                          const stock = row.original as AssetStockRow;
                          const eol = stock.inv_asset.end_of_life;
                          return (
                              <div className="text-sm text-center leading-snug">
                                  {eol
                                      ? formatToIST(eol, {
                                            second: undefined,
                                        })
                                      : "-"}
                              </div>
                          );
                      },
                      size: 140,
                  }
                : null,

            // ================================================================
            // 11. Location
            // ================================================================
            {
                accessorKey: "req_location",
                header: () => <div className="text-center font-semibold">Location</div>,
                cell: ({ row }) => (
                    <div
                        className="text-sm max-w-[160px] break-words whitespace-normal leading-snug text-center mx-auto"
                        title={row.original.req_location || "-"}
                    >
                        {row.original.req_location || "-"}
                    </div>
                ),
            },

            // ================================================================
            // 12. Source
            // ================================================================
            {
                accessorKey: "source",
                header: () => <div className="text-center font-semibold">Source</div>,
                cell: ({ row }) => (
                    <div className="flex justify-center">
                        <div className="text-sm">{row.original.source || "-"}</div>
                    </div>
                ),
                size: 100,
            },
        ] as (ColumnDef<AssetStockRow> | null)[]
    ).filter(Boolean) as ColumnDef<AssetStockRow>[];
