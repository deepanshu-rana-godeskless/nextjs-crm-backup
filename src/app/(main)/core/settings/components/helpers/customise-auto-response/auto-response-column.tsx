"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { ArrowUp, ArrowDown, ArrowUpDown, Edit } from "lucide-react";
import { cn } from "@/lib/utils";

export const AutoResponseColumn = (

    messageSort: "asc" | "desc" | null,
    setMessageSort: React.Dispatch<
        React.SetStateAction<"asc" | "desc" | null>
    >,
    customData: any[],
    editable: "Yes" | "No" | null,
    showCustomColumns: boolean,
    onEdit: (row: any) => void,

): ColumnDef<any>[] => {
    const columns: ColumnDef<any>[] = [
        {
            id: "rowNumber", 
            header: () => (
                <div className="px-3 py-2 text-center font-semibold">
                    Sr.No
                </div>
            ),
            cell: ({ row }) => (
                <div className="px-3 py-3 text-center font-medium">
                    {row.index + 1}
                </div>
            ),
        },


        {
            accessorKey: "name",
            header: () => (
                <div className={cn("flex items-center gap-2 py-2 px-3",
                    showCustomColumns
                        ? "justify-left"
                        : "justify-center")}>
                    <span className="font-semibold">Default Message</span>

                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => {
                            setMessageSort((prev) =>
                                prev === "asc"
                                    ? "desc"
                                    : prev === "desc"
                                        ? null
                                        : "asc"
                            );
                        }}
                    >
                        {messageSort === "asc" && <ArrowUp className="h-4 w-4" />}
                        {messageSort === "desc" && <ArrowDown className="h-4 w-4" />}
                        {!messageSort && (
                            <ArrowUpDown className="h-4 w-4 opacity-50" />
                        )}
                    </Button>
                </div>
            ),
            cell: ({ row }) => (
                <div
                    className={cn(
                        "whitespace-pre-line px-1 py-1 leading-relaxed",
                        showCustomColumns
                            ? "text-left"
                            : " max-w-xl text-left"
                    )}
                >
                    {row.original.default_message}
                </div>
            ),
        },
    ];
    if (showCustomColumns) {
        columns.push({
            accessorKey: "custom_message",
            header: "Custom Message",
            cell: ({ row }) => (
                <div className="whitespace-pre-line  px-1 py-1 text-foreground">
                    {row.original.custom_message ?? "-"}
                </div>
            ),
        });

        // Conditionally add Actions column
        columns.push({
            id: "actions",
            header: "Actions",
            cell: ({ row }) => {
                const isEditable = row.original.editable === "Yes";

                return (
                    <Button
                        variant="ghost"
                        size="icon"
                        disabled={!isEditable}
                        className="h-8 w-8"
                        onClick={() => onEdit(row.original)}
                    >
                        <Edit className="h-4 w-4 text-muted text-primary" />
                    </Button>
                );
            },
        });
    }

    return columns;
};