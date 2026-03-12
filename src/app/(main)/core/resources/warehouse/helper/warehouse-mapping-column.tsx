"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Ban, Edit } from "lucide-react";

export const WarehouseMappingColumn = (
  // onEdit: (row: any) => void,
  handleDeleteClick: (row: any) => void,
): ColumnDef<any>[] => [
    {
      header: "Sr No.",
      cell: ({ row }) => row.index + 1,
    },
    {
      header: "Warehouse Manager",
      cell: ({ row }) => (
        <div className="whitespace-normal break-words max-w-[180px]">
          {row.original.warehouse_manager_name || "-"}
        </div>
      )
    },
    {
      header: "Warehouses",
      cell: ({ row }) => {
        const warehouses = row.original.warehouses ?? [];

        if (!warehouses.length) return "-";

        const warehouseText = warehouses
          .map((w: any) => w.warehouse_name)
          .join(", ");

        return (
          <div className="whitespace-normal break-words leading-relaxed max-w-[420px]">
            {warehouseText}
          </div>
        );
      },
    },
    {
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex gap-2 justify-start">
          {/* <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 cursor-pointer"
            onClick={() => onEdit(row.original)}
          >
            <Edit className="h-4 w-4" />
          </Button> */}
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 cursor-pointer text-destructive hover:text-destructive hover:bg-destructive/10"
            onClick={() => handleDeleteClick(row.original)}
          >
            <Ban className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];
