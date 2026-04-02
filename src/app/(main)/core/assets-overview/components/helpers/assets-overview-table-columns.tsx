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
        header: () => <div className="text-center">ID</div>,
        cell: ({ row }) => (
            <span className="text-sm text-muted-foreground tabular-nums text-center block">
                {row.original.id}
            </span>
        ),
        size: 60,
    },
    {
        accessorKey: "name",
        header: () => <div className="text-center">Asset Name</div>,
        cell: ({ row }) => (
            <div className="flex items-center justify-center gap-3">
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
        header: () => <div className="text-center">Location / Address</div>,
        cell: ({ row }) => (
            <span className="text-sm text-muted-foreground text-center block">
                {row.original.address}
            </span>
        ),
    },
    {
        accessorKey: "ownerName",
        header: () => <div className="text-center">Assigned To</div>,
        cell: ({ row }) => (
            <div className="flex items-center justify-center gap-2">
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
        header: () => <div className="text-center">Asset Type</div>,
        cell: ({ row }) => (
            <span className="text-sm text-center block">{row.original.type}</span>
        ),
    },
    {
        accessorKey: "status",
        header: () => <div className="text-center">Status</div>,
        cell: ({ row }) => {
            const status = row.original.status;
            const variant = statusVariant[status] ?? statusVariant.Available;
            return (
                <div className="flex justify-center">
                    <Badge
                        variant="outline"
                        className={`gap-1.5 font-medium ${variant.className}`}
                    >
                        <span className={`h-1.5 w-1.5 rounded-full ${variant.dot}`} />
                        {status}
                    </Badge>
                </div>
            );
        },
    }
];
