"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Edit, Eye } from "lucide-react";
import { Resource } from "../types/resources";

export const resourceColumns = (
  onEdit: (row: Resource) => void,
  onQuantityClick: (row: Resource) => void,
  data: Resource[]
): ColumnDef<Resource>[] => [
    {
      header: "No.",
      cell: ({ row }) => row.index + 1,
    },
    {
      accessorKey: "name",
      header: "Name",
      cell: ({ row }) => (
        <div className="font-medium">{row.original.name}</div>
      ),
    },
    {
      accessorKey: "description",
      header: () => (
        <div className="text-start w-full">Description</div>
      ),
      cell: ({ row }) => (
        <div className={` w-full text-muted-foreground ${!row.original.description ? "text-center" : "text-start"}`}>
          {row.original.description || "-"}
        </div>
      ),
    },
    {
      header: "Resource Id",
      cell: ({ row }) => row.original.resource_id
    },
    {
      header: "Type",
      cell: ({ row }) => row.original.res_type_detail.name
    },
    {
      header: "Location",
      cell: ({ row }) => row.original.location_detail.name
    },
    {
      header: "Source",
      cell: ({ row }) => row.original.source
    },
    {
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex gap-2 justify-start">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => onEdit(row.original)}
          >
            <Edit className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => onQuantityClick(row.original)}
          >
            <Eye className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];
