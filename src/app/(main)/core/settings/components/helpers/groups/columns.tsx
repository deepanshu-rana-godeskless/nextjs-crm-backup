"use client";

import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Trash2, Edit, CheckCircle, XCircle } from "lucide-react";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { toast } from "sonner";
import { calculateGroupSerialNumber, canDeleteGroup } from "../../../lib/groups-utils";
import type { GroupRow } from "../../../types/groups";

/**
 * Define columns for the groups data table
 * Sr.No, Name, group_id, Restricted Access, Colour, Actions
 */
export const groupsColumns: ColumnDef<GroupRow>[] = [
    // ============================================================================
    // Sr.No Column (Serial Number)
    // ============================================================================
    {
        accessorKey: "srNo",
        header: "Sr.No",
        cell: ({ row }) => (
            <div className="text-sm font-medium tabular-nums">
                {row.original.srNo}
            </div>
        ),
        enableSorting: false,
        enableHiding: false,
        size: 60,
    },

    // ============================================================================
    // Name Column
    // ============================================================================
    {
        accessorKey: "name",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Name" />
        ),
        cell: ({ row }) => (
            <div className="truncate block font-medium max-w-[150px]">
                {row.original.name || "-"}
            </div>
        ),
        enableHiding: false,
    },

    // ============================================================================
    // Source Column
    // ============================================================================
    {
        accessorKey: "source",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Source" />
        ),
        cell: ({ row }) => {
            const source = row.original.source;
            return (
                <Badge variant="outline" className="w-fit">
                    {source || "-"}
                </Badge>
            );
        },
        enableSorting: false,
    },

    // ============================================================================
    // Group ID Column
    // ============================================================================
    {
        accessorKey: "group_id",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Group ID" />
        ),
        cell: ({ row }) => (
            <div className="truncate block text-sm font-normal text-foreground max-w-[100px]">
                {row.original.group_id || "-"}
            </div>
        ),
    },

    // ============================================================================
    // Restricted Access Column (read_only status)
    // ============================================================================
    {
        accessorKey: "read_only",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Restricted Access" />
        ),
        cell: ({ row }) => {
            const isRestricted = row.original.read_only;
            return (
                <Badge
                    variant={isRestricted ? "default" : "secondary"}
                    className="flex items-center gap-1.5 w-fit"
                >
                    {isRestricted ? (
                        <>
                            <CheckCircle className="h-3.5 w-3.5" />
                            <span>Restricted</span>
                        </>
                    ) : (
                        <>
                            <XCircle className="h-3.5 w-3.5" />
                            <span>Unrestricted</span>
                        </>
                    )}
                </Badge>
            );
        },
        enableSorting: false,
    },

    // ============================================================================
    // Colour Column
    // ============================================================================
    {
        accessorKey: "colour",
        header: "Colour",
        cell: ({ row }) => {
            const colour = row.original.colour;
            if (!colour) return <div className="text-sm text-muted-foreground">-</div>;

            return (
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <button
                                className="w-5 h-5 rounded border border-zinc-300 dark:border-zinc-600 cursor-pointer hover:opacity-80 transition-opacity"
                                style={{ backgroundColor: colour }}
                                type="button"
                            />
                        </TooltipTrigger>
                        <TooltipContent side="right" className="bg-popover text-popover-foreground border border-border">
                            <p className="text-xs font-mono">{colour}</p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            );
        },
        enableSorting: false,
    },

    // ============================================================================
    // Actions Column
    // ============================================================================
    {
        id: "actions",
        header: "Actions",
        cell: ({ row, table }) => {
            const meta = table.options.meta as any;
            const canDelete = canDeleteGroup(row.original.source, row.original.is_system_generated);

            const handleEdit = () => {
                if (meta?.onEditGroup) {
                    meta.onEditGroup(row.original);
                } else {
                    toast.info("Edit functionality not available");
                }
            };

            const handleDelete = () => {
                if (meta?.onDeleteGroup) {
                    meta.onDeleteGroup(row.original.id);
                } else {
                    toast.error("Delete functionality not available");
                }
            };

            return (
                <div className="flex items-center gap-2">
                    {/* Edit Button */}
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleEdit}
                        title="Edit group"
                        className="h-8 w-8 p-0"
                    >
                        <Edit className="h-4 w-4" />
                    </Button>

                    {/* Delete Button - Only show if deletable */}
                    {canDelete && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleDelete}
                            title="Delete group"
                            className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                        >
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    )}
                </div>
            );
        },
        enableSorting: false,
        enableHiding: false,
    },
];
