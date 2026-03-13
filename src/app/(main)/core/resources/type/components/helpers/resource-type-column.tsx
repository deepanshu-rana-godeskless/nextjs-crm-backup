"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Edit, Eye } from "lucide-react";
import { Resource, RESOURCE_TYPE_MAP } from "../../types/resource-type";
import { Badge } from "@/components/ui/badge";

export const resourceTypeColumns = (
    onEdit: (row: Resource) => void,
    isGoDeskless: boolean,
    isWarehouseManager: boolean,
): ColumnDef<Resource>[] => {

    const columns: ColumnDef<Resource>[] = [
        {
            header: "Sr No.",
            cell: ({ row }) => row.index + 1,
        },
        {
            accessorKey: "name",
            header: "Name",
            cell: ({ row }) => (
                <div className="font-medium whitespace-normal break-words max-w-[200px] leading-snug">
                    {row.original.name}</div>
            ),
        },
        {
            accessorKey: "description",
            header: () => (
                <div className="text-start w-full">Description</div>
            ),
            cell: ({ row }) => (
                <div
                    className={`whitespace-normal break-words max-w-[220px] leading-snug text-muted-foreground ${!row.original.description ? "text-start pl-4" : "text-start"
                        }`}
                >
                    {row.original.description || "-"}
                </div>
            ),
        },

        {
            header: "Resource Type",
            cell: ({ row }) => (
                <div className="whitespace-normal break-words max-w-[180px]">
                    {row.original.resource_type}
                </div>
            )
        },
        {
            header: "Source",
            cell: ({ row }) => (
                <div className="whitespace-normal break-words max-w-[200px]">
                    <Badge variant="outline" className="text-sm capitalize">
                        {row.original.source}
                    </Badge>
                </div>
            )
        },
    ];

    if (isGoDeskless && !isWarehouseManager) {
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
                </div>
            ),
        });
    }
    return columns;
}
