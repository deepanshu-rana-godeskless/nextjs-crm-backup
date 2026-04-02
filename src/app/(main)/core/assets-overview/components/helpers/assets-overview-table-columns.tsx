"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { AssetInventoryRow } from "../../types/assets-overview";

const statusVariant: Record<string, { className: string; dot: string }> = {
    Available: { className: "bg-green-50 text-green-700 border-green-200", dot: "bg-green-500" },
    Unavailable: { className: "bg-red-50 text-red-700 border-red-200", dot: "bg-red-500" },
    Maintenance: { className: "bg-yellow-50 text-yellow-700 border-yellow-200", dot: "bg-yellow-500" },
};

export const inventoryTableColumns: ColumnDef<AssetInventoryRow>[] = [
    {
        accessorKey: "id",
        header: "No",
        cell: ({ row }) => (
            <span className="text-sm text-muted-foreground tabular-nums">
                {row.original.id}
            </span>
        ),
        size: 60,
    },
    {
        accessorKey: "name",
        header: "Asset Name",
        cell: ({ row }) => (
            <div className="flex items-center gap-3">
                <Avatar className="h-8 w-8 rounded-md">
                    <AvatarImage src={row.original.image} alt={row.original.name} />
                    <AvatarFallback className="rounded-md text-[10px]">
                        {row.original.name.slice(0, 2).toUpperCase()}
                    </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium">{row.original.name}</span>
            </div>
        ),
    },
    {
        accessorKey: "address",
        header: "Location / Address",
        cell: ({ row }) => (
            <span className="text-sm text-muted-foreground">
                {row.original.address}
            </span>
        ),
    },
    {
        accessorKey: "ownerName",
        header: "Assigned To",
        cell: ({ row }) => (
            <div className="flex items-center gap-2">
                <Avatar className="h-6 w-6">
                    <AvatarImage
                        src={row.original.ownerAvatar}
                        alt={row.original.ownerName}
                    />
                    <AvatarFallback className="text-[10px]">
                        {row.original.ownerName
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                    </AvatarFallback>
                </Avatar>
                <span className="text-sm">{row.original.ownerName}</span>
            </div>
        ),
    },
    {
        accessorKey: "type",
        header: "Asset Type",
        cell: ({ row }) => (
            <span className="text-sm">{row.original.type}</span>
        ),
    },
    {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
            const status = row.original.status;
            const variant = statusVariant[status] ?? statusVariant.Available;
            return (
                <Badge
                    variant="outline"
                    className={`gap-1.5 font-medium ${variant.className}`}
                >
                    <span className={`h-1.5 w-1.5 rounded-full ${variant.dot}`} />
                    {status}
                </Badge>
            );
        },
    },
];
