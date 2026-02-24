// columns.tsx
"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { Edit, Trash2 } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { authUtils } from "@/lib/auth-utils";
import { encrypt } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

const token = authUtils.getToken() || "";

export const ChecklistColumns = (
    onView: (row: any) => void,
    onDelete: (row: any) => void,
    onEdit: (row: any) => void,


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
                if (!link) {
                    return <span className="text-muted-foreground">—</span>;
                }
                const encryptedToken = encodeURIComponent(encrypt(token));
                const url = `${link}&userToken=${encryptedToken}&formId=${checklistID}`;
                return (
                    <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 underline italic hover:text-blue-800 whitespace-nowrap cursor-pointer"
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
                    return <span className="text-muted-foreground">—</span>
                }

                return (
                    <Badge variant="outline" className="text-sm capitalize">
                        {Tags}
                    </Badge>
                );
            },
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
