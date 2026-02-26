"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, ArrowRightLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ResourceInventoryItem } from "../../types/resource-inventory";

// ============================================================================
// PROPS
// ============================================================================

interface ColumnFactoryProps {
    invThirdPartySync: boolean;
    currentPage: number;
    pageSize?: number;
    onTransfer: (item: ResourceInventoryItem) => void;
}

// ============================================================================
// FACTORY
// ============================================================================

export function resourceInventoryColumns({
    invThirdPartySync,
    currentPage,
    pageSize = 20,
    onTransfer,
}: ColumnFactoryProps): ColumnDef<ResourceInventoryItem>[] {
    return [
        // ================================================================
        // 1. Sr. No
        // ================================================================
        {
            id: "sr_no",
            header: "Sr. No",
            cell: ({ row }) => {
                return (currentPage - 1) * pageSize + row.index + 1;
            },
            size: 70,
        },

        // ================================================================
        // 2. Inventory Code
        // ================================================================
        {
            accessorKey: "asset_code",
            header: ({ column }) => (
                <Button
                    variant="ghost"
                    size="sm"
                    className="-ml-3 h-8"
                    onClick={() =>
                        column.toggleSorting(column.getIsSorted() === "asc")
                    }
                >
                    Inventory Code
                    <ArrowUpDown className="ml-1 h-3.5 w-3.5" />
                </Button>
            ),
            cell: ({ row }) => (
                <span className="font-medium">
                    {row.original.asset_code || "-"}
                </span>
            ),
        },

        // ================================================================
        // 3. Resource Name (with line wrapping)
        // ================================================================
        {
            id: "resource_name",
            header: "Resource Name",
            accessorFn: (row) => row.resource_details?.resource_name ?? "-",
            cell: ({ row }) => (
                <div className="font-medium text-sm max-w-[140px] break-words whitespace-normal leading-snug">
                    {row.original.resource_details?.resource_name || "-"}
                </div>
            ),
            size: 140,
        },

        // ================================================================
        // 4. Resource Code (with line wrapping)
        // ================================================================
        {
            id: "resource_code",
            header: "Resource Code",
            accessorFn: (row) => row.resource_details?.resource_id ?? "-",
            cell: ({ row }) => (
                <div className="text-sm max-w-[110px] break-words whitespace-normal leading-snug">
                    {row.original.resource_details?.resource_id || "-"}
                </div>
            ),
            size: 110,
        },

        // ================================================================
        // 5. Resource Type (with line wrapping)
        // ================================================================
        {
            id: "resource_type",
            header: "Resource Type",
            accessorFn: (row) => row.resource_details?.resource_type ?? "-",
            cell: ({ row }) => (
                <div className="text-sm max-w-[120px] break-words whitespace-normal leading-snug">
                    {row.original.resource_details?.resource_type || "-"}
                </div>
            ),
            size: 120,
        },

        // ================================================================
        // 6. Location (fixed restricted width, wraps)
        // ================================================================
        {
            id: "location",
            header: "Location",
            accessorFn: (row) =>
                row.resource_details?.resource_location ?? "-",
            cell: ({ row }) => (
                <div
                    className="text-sm max-w-[180px] break-words whitespace-normal leading-snug"
                    title={
                        row.original.resource_details?.resource_location || "-"
                    }
                >
                    {row.original.resource_details?.resource_location || "-"}
                </div>
            ),
            size: 180,
        },

        // ================================================================
        // 7. Quantity
        // ================================================================
        {
            accessorKey: "quantity",
            header: "Quantity",
            cell: ({ row }) => (
                <span className="text-sm">
                    {row.original.quantity ?? "-"}
                </span>
            ),
            size: 90,
        },

        // ================================================================
        // 8. Source
        // ================================================================
        {
            accessorKey: "source",
            header: "Source",
            cell: ({ row }) => (
                <span className="text-sm">{row.original.source || "-"}</span>
            ),
        },

        // ================================================================
        // 9. Transfer (hidden when invThirdPartySync === true)
        // ================================================================
        ...(!invThirdPartySync
            ? [
                  {
                      id: "transfer",
                      header: "Transfer",
                      cell: ({
                          row,
                      }: {
                          row: { original: ResourceInventoryItem };
                      }) => (
                          <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 cursor-pointer"
                              onClick={(e) => {
                                  e.stopPropagation();
                                  onTransfer(row.original);
                              }}
                              title="Transfer inventory"
                          >
                              <ArrowRightLeft className="h-4 w-4" />
                          </Button>
                      ),
                      size: 80,
                  } as ColumnDef<ResourceInventoryItem>,
              ]
            : []),
    ];
}
