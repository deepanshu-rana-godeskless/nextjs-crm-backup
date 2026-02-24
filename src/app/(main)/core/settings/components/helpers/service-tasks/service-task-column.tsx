// columns.tsx
"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Edit, Trash2 } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatToISTDateShort } from "@/lib/utils";

export const ServiceTaskColumn = (
    onView: (id: number) => void,
    onDelete: (row: any) => void,
    onEdit: (row: any) => void,
    onLink: (id: number) => void,


): ColumnDef<any>[] => [
        {
            header: "Sr.No",
            cell: ({ row }) => (
                <span className="font-medium">{row.index + 1}</span>
            ),
        },
        {
            accessorKey: "name",
            header: "Name",
            cell: ({ row }) => {
                const MAX_LENGTH = 20;

                const truncateText = (text: string, length = MAX_LENGTH) =>
                    text.length > length ? text.slice(0, length) + "…" : text;
                const name: string = row.original.name;

                if (name.length <= 20) {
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
            header: "Created Date",
            cell: ({ row }) => (
                <div className="">
                    <span> {formatToISTDateShort(row.original.created_at)}</span>
                </div>
            ),
        },
        {
            header: "View Checklists",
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
            header: "Updated Date",
            cell: ({ row }) => (
                <div className="">
                    <span> {formatToISTDateShort(row.original.updated_at)}</span>
                </div>
            ),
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
                        <Edit className="h-4 w-4 text-muted text-primary" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                        onClick={() => onDelete(row.original)}
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            ),
        },
    ];
