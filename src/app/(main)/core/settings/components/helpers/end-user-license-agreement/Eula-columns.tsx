// columns.tsx
"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Check, CircleX, Edit, Trash2, X } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatToIST, formatToISTDateOnly, formatToISTDateShort } from "@/lib/utils";

export const EulaColumns = (
    onView: (id: number) => void,
    onDelete: (row: any) => void,
    onEdit: (row: any) => void,
    onLink: (id: number) => void,


): ColumnDef<any>[] => [
        {
            header: "No.",
            cell: ({ row }) => (
                <span className="font-medium">{row.index + 1}</span>
            ),
        },
        {
            accessorKey: "name",
            header: "Catalog",
            cell: ({ row }) => {
                const MAX_LENGTH = 80;

                const truncateText = (text: string, length = MAX_LENGTH) =>
                    text.length > length ? text.slice(0, length) + "…" : text;
                const name = row.original.version;

                if (!name) {
                    return <span>-</span>;
                }


                if (name.length <= 80) {
                    return <span>{name}</span>;
                }

                return (
                    <div className="flex items-center gap-2">
                        <span>{truncateText(name)}</span>

                        <Popover>
                            <PopoverTrigger asChild >
                                <Button
                                    variant="link"
                                    size="sm"
                                    className="px-0 h-auto text-blue-600"
                                    type="button"
                                >
                                    more
                                </Button>
                            </PopoverTrigger>

                            <PopoverContent
                                side="right"
                                align="start"
                                className="max-w-md max-h-60 overflow-y-auto break-words"
                            >
                                {row.original.version}
                            </PopoverContent>
                        </Popover>
                    </div>
                );

            },
        },

        {
            header: "View Service ",
            cell: ({ row }) => (
                <span>{formatToISTDateShort(row.original.created_datetime)}</span>
            ),
        },
        {
            header: "Is Live",
            cell: ({ row }) =>
            (
                <>
                    <span>
                        {row.original.is_live === true ?
                            <Check className="text-green-500" /> :
                            <X className="text-red-500" />}
                    </span>
                </>
            )
        },
        {
            header: "View Service Tasks",
            cell: ({ row }) => (
                <> <span> {row.original.live_date !== null || row.original.is_older_version === true ? <>{formatToISTDateShort(row.original.live_date)}</> : "-"}</span></>
            ),
        },
        {
            header: "Actions",
            cell: ({ row }) => (<>
                {row.original.live_date === null &&
                    <div className="flex gap-2 justify-start">
                        <button
                            type="button"
                            className="
                        flex items-center justify-center
                        h-8 w-8 rounded-md
                        border border-border
                        text-red-600 dark:text-red-400
                        hover:bg-red-100 dark:hover:bg-red-900
                        transition"
                            onClick={(e) => {
                                e.stopPropagation(); // ✅ ADD THIS
                                onDelete(row.original);
                            }}
                        >
                            <Trash2 className="h-4 w-4" />
                        </button>
                        <button
                            type="button"
                            className="
                        flex items-center justify-center
                        h-8 w-8 rounded-md
                        border border-border
                        text-foreground
                        hover:bg-accent hover:text-accent-foreground
                        transition"
                            onClick={(e) => {
                                e.stopPropagation(); // ✅ ADD THIS
                                onEdit(row.original);
                            }}
                        >
                            <Edit className="h-4 w-4" />
                        </button>
                    </div>
                }
            </>
            ),
        },
    ];
