"use client";

import { ColumnDef } from "@tanstack/react-table";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";

export const InventoryDistributionColumn: ColumnDef<any>[] = [
    // ✅ SR NO (NO SORT)
    {
        header: "Sr No.",
        enableSorting: false,
        meta: { className: "text-center" },
        cell: ({ row }) => row.index + 1,
    },

    // ✅ CODE (STRING SORT)
    {
        accessorKey: "asset_code",
        meta: { className: "text-start" },
        header: ({ column }) => (
            <div className="flex justify-start  ">
                Code
            </div>
        ),
        cell: ({ row }) => (
            <div className="truncate block text-sm font-medium max-w-[180px]">
                {row.original.asset_code}
            </div>
        ),
        enableHiding: false,
        enableSorting: false,


    },
    // ✅ CHECKED-IN
    {
        id: "checked_in",
        accessorFn: (row) => Number(row.counts?.checked_in ?? 0),
        enableSorting: true,
        header: ({ column }) => (
            <div className="flex justify-end">
                <DataTableColumnHeader column={column} title="Checked-In" />
            </div>
        ),
        meta: { className: "text-center" },
        cell: ({ row }) => row.original.counts?.checked_in ?? "-",
    },

    // ✅ IN-TRANSIT
    {
        id: "in_transit",
        accessorFn: (row) => Number(row.counts?.in_transit ?? 0),
        enableSorting: true,
        header: ({ column }) => (
            <div className="flex justify-end">
                <DataTableColumnHeader column={column} title="In-Transit" />
            </div>
        ),
        meta: { className: "text-center" },
        cell: ({ row }) => row.original.counts?.in_transit ?? "-",
    },

    // ✅ READY TO DEPLOY
    {
        id: "ready_to_deploy",
        accessorFn: (row) => Number(row.counts?.ready_to_deploy ?? 0),
        enableSorting: true,
        header: ({ column }) => (
            <div className="flex justify-end">
                <DataTableColumnHeader column={column} title="Ready to Deploy" />
            </div>
        ),
        meta: { className: "text-center" },
        cell: ({ row }) => row.original.counts?.ready_to_deploy ?? "-",
    },

    // ✅ DEPLOYED
    {
        id: "deployed",
        accessorFn: (row) => Number(row.counts?.deployed ?? 0),
        enableSorting: true,
        header: ({ column }) => (
            <div className="flex justify-end">
                <DataTableColumnHeader column={column} title="Deployed" />
            </div>
        ),
        meta: { className: "text-center" },
        cell: ({ row }) => row.original.counts?.deployed ?? "-",
    },

    // ✅ OTHERS (DYNAMIC SUM SORT)
    {
        id: "others",
        enableSorting: true,

        // 🔥 Important → sorting uses calculated value
        accessorFn: (row) => {
            const counts = row.counts ?? {};
            const fixedKeys = ["in_transit", "checked_in", "ready_to_deploy", "deployed"];

            return Object.entries(counts)
                .filter(([key]) => !fixedKeys.includes(key))
                .reduce((sum, [, value]) => sum + Number(value ?? 0), 0);
        },

        header: ({ column }) => (
            <div className="flex justify-end">
                <DataTableColumnHeader column={column} title="Others" />
            </div>
        ),


        meta: { className: "text-center" },

        // UI stays same
        cell: ({ row }) => {
            const counts = (row.original.counts ?? {}) as Record<string, number>;
            const fixedKeys = ["in_transit", "checked_in", "ready_to_deploy", "deployed"];

            const dynamicEntries = Object.entries(counts).filter(
                ([key, value]) => !fixedKeys.includes(key) && Number(value) !== 0
            );

            if (dynamicEntries.length === 0) return "-";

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

    // ✅ TOTAL
    {
        id: "total",
        accessorFn: (row) => Number(row.total ?? 0),
        enableSorting: true,
        header: ({ column }) => (
            <div className="flex justify-end">
                <DataTableColumnHeader column={column} title="Total" />
            </div>
        ),
        meta: { className: "text-center" },
        cell: ({ row }) => row.original.total ?? "-",
    },

    // ✅ SOURCE (STRING SORT)
    {
        accessorKey: "source",
        enableSorting: false,
        header: ({ column }) => (
            <div className="flex justify-center">
                <DataTableColumnHeader column={column} title="Source" />
            </div>
        ),
        meta: { className: "text-center" },
        cell: ({ row }) => row.original.source ?? "-",
    },
];