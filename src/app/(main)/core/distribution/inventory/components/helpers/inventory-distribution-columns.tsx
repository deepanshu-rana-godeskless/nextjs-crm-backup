"use client";

import { ColumnDef } from "@tanstack/react-table";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
export const InventoryDistributionColumn: ColumnDef<any>[] = [
    {
        header: "Sr No.",
        meta: { className: "text-center" },
        cell: ({ row }) => row.index + 1,
    },
    {
        accessorKey: "Code",
        header: () => (
            <div className="w-full text-left pl-4">
                Code
            </div>
        ),
        meta: { className: "text-left justify-start pl-4" },
        cell: ({ row }) => row.original.asset_code || "-",
    },
    {
        header: "Checked-In",
        meta: { className: "text-center" },
        cell: ({ row }) => row.original.counts.checked_in || "-",
    },
    {
        header: "In-Transit",
        meta: { className: "text-center" },
        cell: ({ row }) => row.original.counts.in_transit || "-",
    },
    {
        header: "Ready to Deploy",
        meta: { className: "text-center" },
        cell: ({ row }) => row.original.counts.ready_to_deploy || "-",
    },
    {

        header: "Deployed",
        meta: { className: "text-center" },
        cell: ({ row }) => row.original.counts.deployed || "-",
    },
    {
        accessorKey: "Others",
        header: () => <div className="w-full text-center">Others</div>,
        meta: { className: "text-center" },
        cell: ({ row }) => {
            const counts = (row.original.counts ?? {}) as Record<string, number>;
            // Permanent keys (ignore these)
            const fixedKeys = [
                "in_transit",
                "checked_in",
                "ready_to_deploy",
                "deployed",
            ];
            // Extract dynamic keys only
            const dynamicEntries = Object.entries(counts).filter(
                ([key, value]) => !fixedKeys.includes(key) && Number(value) !== 0
            );
            if (dynamicEntries.length === 0) return "-";
            // Sum shown in table cell (if multiple dynamic keys exist)
            const total = dynamicEntries.reduce((sum, [, value]) => sum + Number(value), 0);
            return (
                <Popover>
                    <PopoverTrigger asChild>
                        <button className="text-blue-600 underline hover:text-blue-800 font-medium">
                            {total}
                        </button>
                    </PopoverTrigger>
                    <PopoverContent className="w-64 text-sm space-y-2">
                        {dynamicEntries.map(([key, value]) => (
                            <div key={key} className="flex justify-between">
                                <span className="text-muted-foreground">{key}</span>
                                <span className="font-medium">{Number(value)}</span>
                            </div>
                        ))}
                    </PopoverContent>
                </Popover>
            );
        },
    },
    {
        header: "Total",
        meta: { className: "text-center" },
        cell: ({ row }) => row.original.total || "-",
    },
    {
        accessorKey: "Source",
        header: () => (
            <div className="w-full text-left pl-4">
                Source
            </div>
        ),
        meta: { className: "text-left justify-start pl-4" },
        cell: ({ row }) => row.original.source || "-",
    },
];