"use client";

import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Trash2, Edit } from "lucide-react";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { VerificationBadge } from "./verification-badge";
import { AssignedLocationPopover } from "./assigned-location-popover";
import {
    formatRoles,
    getVerificationStatus,
    getLocationDisplay,
    hasDedicatedLocations,
} from "../../../lib/agents-utils";
import type { AgentRow } from "../../../types/agents";

/**
 * Define columns for the agents data table
 * Columns: Selection, Sr.No, Name, Roles, Email, Agent Type, Verified, Location, Assigned Location, Source, Actions
 */
export const agentColumns: ColumnDef<AgentRow>[] = [
    // ============================================================================
    // Selection Checkbox Column
    // ============================================================================
    {
        id: "select",
        header: ({ table }) => (
            <Checkbox
                checked={
                    table.getIsAllPageRowsSelected() ||
                    (table.getIsSomePageRowsSelected() && "indeterminate")
                }
                onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                aria-label="Select all rows"
                className="cursor-pointer"
            />
        ),
        cell: ({ row }) => (
            <Checkbox
                checked={row.getIsSelected()}
                onCheckedChange={(value) => row.toggleSelected(!!value)}
                onClick={(e) => e.stopPropagation()}
                aria-label="Select row"
                className="cursor-pointer"
            />
        ),
        enableSorting: false,
        enableHiding: false,
    },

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
        accessorKey: "full_name",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Name" />
        ),
        cell: ({ row }) => {
            const fullName = row.original.full_name || "Unknown";
            return (
                <div className="max-w-[100px] whitespace-normal break-words">
                    <span className="font-medium text-sm leading-tight">
                        {fullName}
                    </span>
                </div>
            );
        },
        enableHiding: false,
        size: 120,
    },

    // ============================================================================
    // Roles Column
    // ============================================================================
    {
        accessorKey: "multi_role",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Roles" />
        ),
        cell: ({ row }) => {
            const roles = formatRoles(row.original.multi_role);
            return (
                <div className="text-sm max-w-[80px] whitespace-normal break-words leading-tight">
                    {roles}
                </div>
            );
        },
        size: 130,
    },

    // ============================================================================
    // Email Column
    // ============================================================================
    {
        accessorKey: "email",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Email" />
        ),
        cell: ({ row }) => (
            <div className="text-sm font-normal text-foreground max-w-[120px] whitespace-normal break-all leading-tight">
                {row.original.email || "-"}
            </div>
        ),
        size: 150,
    },

    // ============================================================================
    // Agent Type Column
    // ============================================================================
    {
        accessorKey: "agent_type",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Agent Type" />
        ),
        cell: ({ row }) => {
            const agentType = row.original.agent_type;

            return agentType ? (
                <span className="text-sm text-foreground max-w-[40px] whitespace-normal break-words leading-tight">
                    {agentType}
                </span>
            ) : (
                <span className="text-muted-foreground text-sm">-</span>
            );
        },
    },


    // ============================================================================
    // Verified Column (Complex Logic)
    // ============================================================================
    {
        accessorKey: "is_active",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Verified" />
        ),
        cell: ({ row }) => {
            const isVerified = getVerificationStatus(row.original);
            return (
                <div className="flex items-center">
                    <VerificationBadge isVerified={isVerified} />
                </div>
            );
        },
    },

    // ============================================================================
    // Location Column (Conditional)
    // ============================================================================
    {
        accessorKey: "user_location",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Location" />
        ),
        cell: ({ row }) => {
            const locationDisplay = getLocationDisplay(row.original);
            return (
                <div className="text-sm max-w-[100px] whitespace-normal break-words leading-tight" title={locationDisplay}>
                    {locationDisplay}
                </div>
            );
        },
        size: 140,
    },

    // ============================================================================
    // Assigned Location Column (with Popover)
    // ============================================================================
    // {
    //     accessorKey: "dedicated_location",
    //     header: ({ column }) => (
    //         <DataTableColumnHeader column={column} title="Assigned Location" />
    //     ),
    //     size: 60,
    //     minSize: 20,
    //     maxSize: 70,
    //     cell: ({ row }) => {
    //         const dedicatedLocations = row.original.dedicated_location;

    //         if (hasDedicatedLocations(row.original)) {
    //             return <AssignedLocationPopover locations={dedicatedLocations} />;
    //         }

    //         return <span className="text-muted-foreground text-sm text-sm max-w-[100px] whitespace-normal break-words leading-tight">-</span>;
    //     },
    // },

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
            return source ? (
                <Badge variant="outline" className="text-sm capitalize">
                    {source}
                </Badge>
            ) : (
                <span className="text-muted-foreground text-sm">-</span>
            );
        },
    },

    // ============================================================================
    // Actions Column (Conditional - only if source === 'GoDeskless')
    // ============================================================================
    {
        id: "actions",
        header: "Actions",
        cell: ({ row, table }) => {
            const source = row.original.source;
            const meta = table.options.meta as any;

            // Only show actions if source is 'GoDeskless'
            if (source !== "GoDeskless") {
                return null;
            }

            const handleEdit = () => {
                if (meta?.onEditAgent) {
                    meta.onEditAgent(row.original);
                } else {
                    toast.info("Edit functionality coming soon");
                }
            };

            const handleDelete = () => {
                if (meta?.onDeleteAgent) {
                    meta.onDeleteAgent(row.original.id);
                } else {
                    toast.error("Delete functionality coming soon");
                }
            };

            return (
                <div className="flex items-center gap-1">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 cursor-pointer hover:bg-primary/10 text-primary"
                        onClick={(e) => {
                            e.stopPropagation();
                            handleEdit();
                        }}
                        title="Edit agent"
                    >
                        <Edit className="h-4 w-4" />
                        <span className="sr-only">Edit</span>
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 cursor-pointer text-destructive hover:text-destructive hover:bg-destructive/10"
                        onClick={(e) => {
                            e.stopPropagation();
                            handleDelete();
                        }}
                        title="Delete agent"
                    >
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Delete</span>
                    </Button>
                </div>
            );
        },
        enableSorting: false,
        enableHiding: false,
    },
];
