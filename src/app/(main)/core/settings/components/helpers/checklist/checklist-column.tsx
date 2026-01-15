// columns.tsx
"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Edit, Trash2 } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { authUtils } from "@/lib/auth-utils";
const token = authUtils.getToken() || "";

export const ChecklistColumns = (
    onDelete: (row: any) => void,
    onEdit: (row: any) => void,


): ColumnDef<any>[] => [

        {
            header: "No.",
            cell: ({ row }) => (
                <span className="font-medium">{row.index + 1}</span>
            ),
        },
        {
            accessorKey: "name",
            header: "Name",
            cell: ({ row }) => {
                const MAX_LENGTH = 80;

                const truncateText = (text: string, length = MAX_LENGTH) =>
                    text.length > length ? text.slice(0, length) + "…" : text;
                const name: string = row.original.form_name;

                if (name.length <= 80) {
                    return <span>{name}</span>;
                }
                console.log("")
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
            header: "Link",
            cell: ({ row }) => {
                const link = row.original.form_link;
                const checklistID = row.original.id;
                console.log("link", link)
                console.log("checklistID", checklistID)
                console.log("token", token)
                const url =
                    `${link}&userToken=${token}&formId=${checklistID}`;
                if (!link) {
                    return <span className="text-muted-foreground">—</span>;
                }

                return (
                    <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 underline italic hover:text-blue-800 whitespace-nowrap"
                    >
                        Click Here
                    </a>
                );
            },
        },
        {
            header: "Tags",
            cell: ({ row }) => {
                const Tags = row.original.tags;

                if (!Tags) {
                    return <span className="text-muted-foreground">—</span>;
                }

                return (
                    <Button>{Tags} </Button>
                );
            },
        },
        {
            header: "Actions",
            cell: ({ row }) => (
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
