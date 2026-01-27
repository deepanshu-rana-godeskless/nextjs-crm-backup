"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { ArrowUp, ArrowDown, ArrowUpDown } from "lucide-react";

export const AutoResponseColumn = (
    messageSort: "asc" | "desc" | null,
    setMessageSort: React.Dispatch<
        React.SetStateAction<"asc" | "desc" | null>
    >
): ColumnDef<any>[] => [
        {
            header: "No.",
            cell: ({ row }) => (
                <span className="font-medium">{row.index + 1}</span>
            ),
        },
        {
            accessorKey: "name",
            header: () => (
                <div className="flex items-center justify-center gap-2">
                    <span>Default Message</span>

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
                <div className="whitespace-pre-line">
                    {row.original.default_message}
                </div>
            ),
        },
    ];
