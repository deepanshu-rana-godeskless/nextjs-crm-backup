"use client";

import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Trash2, Edit, CheckCircle, XCircle } from "lucide-react";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
    formatRequestorDate,
    getRequestorDisplayName,
    getLocationDisplay,
    getCrmType,
} from "../../../lib/requestor-utils";
import type { RequestorRow } from "../../../types/requestor";

/**
 * Define columns for the requestor data table
 * Sr.No, Full Name, Email, Location, Created On, Actions (conditional)
 */
export const requestorColumns: ColumnDef<RequestorRow>[] = [
    // ============================================================================
    // Selection Checkbox Column
    // ============================================================================
    {
        id: "select",
        header: ({ table }) => {
            const crmType = getCrmType();
            return (
                <Checkbox
                    checked={
                        table.getIsAllPageRowsSelected() ||
                        (table.getIsSomePageRowsSelected() && "indeterminate")
                    }
                    onCheckedChange={(value) => {
                        if (crmType !== "GoDeskless" && value) {
                            // Only select rows where source is GoDeskless
                            table.getRowModel().rows.forEach((row) => {
                                if (row.original.user?.source === "GoDeskless") {
                                    row.toggleSelected(true);
                                } else {
                                    row.toggleSelected(false);
                                }
                            });
                        } else {
                            table.toggleAllPageRowsSelected(!!value);
                        }
                    }}
                    aria-label="Select all rows"
                    className="cursor-pointer"
                />
            );
        },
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
    // Full Name Column
    // ============================================================================
    {
        accessorKey: "user.full_name",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Full Name" />
        ),
        cell: ({ row }) => {
            const displayName = getRequestorDisplayName(row.original.user);
            return (
                <div className="flex items-center gap-2">
                    <span className="truncate block font-medium max-w-[150px]">
                        {displayName}
                    </span>
                </div>
            );
        },
        enableHiding: false,
    },

    // ============================================================================
    // Email Column
    // ============================================================================
    {
        accessorKey: "user.email",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Email" />
        ),
        cell: ({ row }) => (
            <div className="truncate block text-sm font-normal text-foreground max-w-[180px]">
                {row.original.user?.email || "-"}
            </div>
        ),
    },

    // ============================================================================
    // Email Verification Status Column
    // ============================================================================
    {
        accessorKey: "user.is_email_verified",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Verified" />
        ),
        cell: ({ row }) => {
            const isEmailVerified = row.original.user?.is_email_verified;
            return (
                <div className="flex items-center gap-1">
                    {isEmailVerified ? (
                        <Badge variant="default" className="bg-green-100 text-green-800 border-green-100 font-semibold">
                            <CheckCircle className="mr-1 h-3 w-3" />
                            Verified
                        </Badge>
                    ) : (
                        <Badge variant="secondary" className="bg-red-100 text-red-800 border-red-100 font-semibold">
                            <XCircle className="mr-1 h-3 w-3" />
                            Not Verified
                        </Badge>
                    )}
                </div>
            );
        },
    },

    // ============================================================================
    // Location Column
    // ============================================================================
    {
        accessorKey: "location_name",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Location" />
        ),
        cell: ({ row }) => {
            const locationDisplay = getLocationDisplay(row.original);
            return (
                <div className="truncate block text-sm max-w-[160px]" title={locationDisplay}>
                    {locationDisplay}
                </div>
            );
        },
    },

    // ============================================================================
    // Source Column
    // ============================================================================
    {
        accessorKey: "user.source",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Source" />
        ),
        cell: ({ row }) => {
            const source = row.original.user?.source;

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
    // Created On Column (date_joined)
    // ============================================================================
    {
        accessorKey: "user.date_joined",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Created On" />
        ),
        cell: ({ row }) => {
            const dateJoined = row.original.user?.date_joined;
            const formattedDate = formatRequestorDate(dateJoined);
            return (
                <div className="text-sm text-foreground">
                    {formattedDate}
                </div>
            );
        },
    },
    // ============================================================================
    // Actions Column (Conditional - only if CRM type = 'GoDeskless')
    // ============================================================================
    {
        id: "actions",
        header: "Actions",
        cell: ({ row, table }) => {
            const crmType = getCrmType();
            const meta = table.options.meta as any;
            const hasResponder = !!row.original.user?.responder_id;

            const handleEdit = () => {
                if (meta?.onEditRequestor) {
                    // Normalize the requestor data before passing to edit handler
                    // Ensure id is set (use user.id as primary source)
                    const requestorData = {
                        ...row.original,
                        id: row.original.id || row.original.user?.id,
                    };
                    meta.onEditRequestor(requestorData);
                } else {
                    toast.info("Edit functionality coming soon");
                }
            };

            const handleDelete = () => {
                if (meta?.onDeleteRequestor) {
                    // Use user.id as the requestor ID for the delete API
                    const requestorId = row.original.user?.id || row.original.id;
                    meta.onDeleteRequestor(requestorId);
                } else {
                    toast.error("Delete functionality coming soon");
                }
            };

            // Check if edit button should be visible (only if CRM is 'GoDeskless')
            const showEditButton = crmType === "GoDeskless";
            
            // Check if delete button should be visible (if CRM is 'GoDeskless' OR no responder_id)
            const showDeleteButton = crmType === "GoDeskless" || !hasResponder;

            // If no buttons should be shown, return null
            if (!showEditButton && !showDeleteButton) {
                return null;
            }

            return (
                <div className="flex items-center gap-1">
                    {showEditButton && (
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleEdit();
                            }}
                            title="Edit requestor"
                        >
                            <Edit className="h-4 w-4" />
                            <span className="sr-only">Edit</span>
                        </Button>
                    )}
                    {showDeleteButton && (
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleDelete();
                            }}
                            title="Delete requestor"
                        >
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Delete</span>
                        </Button>
                    )}
                </div>
            );
        },
        enableSorting: false,
        enableHiding: false,
    },
];
