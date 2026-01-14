// columns.tsx
"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Edit, Trash2 } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export const columns = (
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
                const name: string = row.original.name;

                if (name.length <= 80) {
                    return <span>{name}</span>;
                }

                return (
                    <div className="flex items-center gap-2">
                        <span>{truncateText(name)}</span>

                        <Popover>
                            <PopoverTrigger>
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
                                {name}
                            </PopoverContent>
                        </Popover>
                    </div>
                );

            },
        },

        {
            header: "View Service Tasks",
            cell: ({ row }) => (
                <Button
                    className="bg-blue-100 text-blue-600 hover:bg-blue-200 dark:bg-blue-900 dark:text-blue-300"
                    size="sm"
                    onClick={() => onView(row.original.id)}
                >
                    View
                </Button>
            ),
        },
        {
            header: "Link Service Tasks",
            cell: ({ row }) => (
                <Button
                    className="bg-green-100 text-green-600 hover:bg-green-200 dark:bg-green-900 dark:text-green-300"
                    size="sm"
                    onClick={() => onLink(row.original.id)}
                >
                    Link
                </Button>
            ),
        },
        {
            header: "Actions",
            cell: ({ row }) => (
                <div className="flex gap-2 justify-center">
                    <button
                        type="button"
                        className="
                        flex items-center justify-center
                        h-8 w-8 rounded-md
                        border border-border
                        text-red-600 dark:text-red-400
                        hover:bg-red-100 dark:hover:bg-red-900
                        transition"
                        onClick={() => onDelete(row.original)}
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
                        onClick={() => onEdit(row.original)}
                    >
                        <Edit className="h-4 w-4" />
                    </button>
                </div>
            ),
        },
    ];
