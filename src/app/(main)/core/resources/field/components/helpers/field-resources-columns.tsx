"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Ban, Edit } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export const FiledResourceColumns = (
  onEdit: (row: any) => void,
  handleDeleteClick: (row: any) => void,
  isGoDeskless: boolean
): ColumnDef<any>[] => {

  const columns: ColumnDef<any>[] = [
    {
      header: "Sr No.",
      cell: ({ row }) => row.index + 1,
    },
    {
      header: "Field Agent",
      cell: ({ row }) => (
        <div className="whitespace-normal break-words max-w-[180px]">
          {row.original.field_agent_detail?.[0]?.full_name || "-"}
        </div>
      )
    },
    {
      header: "Resource",
      cell: ({ row }) => (
        <div className="whitespace-normal break-words max-w-[200px]">
          {row.original.inv_resource_detail?.[0]?.name || "-"}
        </div>
      )
    },
    {
      header: "Source",
      cell: ({ row }) => (
        <div className="whitespace-normal break-words max-w-[160px]">
          <Badge variant="outline">{row.original.source}</Badge>
        </div>
      )
    },
    {
      header: "Status",
      cell: ({ row }) => (
        <div className="whitespace-normal break-all max-w-[160px]">
          {row.original.is_active ? "Active" : "Inactive"}
        </div>
      )
    },

  ];

  if (isGoDeskless) {
    columns.push({
      id: "actions",
      header: "Actions",
      enableSorting: false,
      cell: ({ row }) => (
        <div className="flex gap-2 justify-start">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 cursor-pointer"
            onClick={() => onEdit(row.original)}
          >
            <Edit className="h-4 w-4 text-muted text-primary" />
          </Button>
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
    });
  }
  return columns;
}
