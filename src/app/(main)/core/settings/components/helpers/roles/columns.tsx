"use client";

import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Trash2, Edit } from "lucide-react";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { calculateRoleSerialNumber, canDeleteRole, canEditRole } from "../../../lib/roles-utils";
import { getCrmType } from "../../../lib/settings-config";
import type { RoleRow } from "../../../types/roles";

/**
 * Define columns for the roles data table
 * Sr.No, Name, ID/FW_ID (conditional), Source, Actions (conditional)
 */
const baseColumns: ColumnDef<RoleRow>[] = [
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
                {row.original.name || "Not Available"}
            </div>
        ),
        enableHiding: false,
        size: 200,
    },

    // ============================================================================
    // ID Column (Conditional: visible if crmType === "GoDeskless")
    // ============================================================================
    {
        id: "id_column",
        accessorKey: "id",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="ID" />
        ),
        cell: ({ row }) => (
            <div className="text-sm font-normal text-foreground">
                {row.original.id || "Not Available"}
            </div>
        ),
        enableSorting: false,
        size: 150,
    },

    // ============================================================================
    // FreshService ID Column (Conditional: visible if crmType === "Freshservice")
    // ============================================================================
    {
        id: "fw_id_column",
        accessorKey: "fw_id",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="FreshService ID" />
        ),
        cell: ({ row }) => (
            <div className="truncate block text-sm font-normal text-foreground max-w-[100px]">
                {row.original.fw_id || "Not Available"}
            </div>
        ),
        enableSorting: false,
        size: 150,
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
                    {source || "Not Available"}
                </Badge>
            );
        },
        enableSorting: false,
        size: 150,
    },

    // ============================================================================
    // Actions Column (Conditional: visible if crmType === "GoDeskless")
    // ============================================================================
    {
        id: "actions",
        header: "Actions",
        size: 150,
        cell: ({ row, table }) => {
            const meta = table.options.meta as any;
            const crmType = getCrmType();
            const isGoDeskless = crmType === "GoDeskless";
            const canEdit = canEditRole(row.original.source, row.original.is_system_generated);
            const canDelete = canDeleteRole(row.original.source, row.original.is_system_generated);

            if (!isGoDeskless) return null;

            const handleEdit = () => {
                if (meta?.onEditRole) {
                    meta.onEditRole(row.original);
                } else {
                    toast.info("Edit functionality not available");
                }
            };

            const handleDelete = () => {
                if (meta?.onDeleteRole) {
                    meta.onDeleteRole(row.original);
                } else {
                    toast.error("Delete functionality not available");
                }
            };

            return (
                <div className="flex items-center gap-2">
                    {/* Edit Button - only if editable */}
                    {canEdit && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleEdit}
                            title="Edit role"
                            className="h-8 w-8 p-0 cursor-pointer"
                        >
                            <Edit className="h-4 w-4" />
                        </Button>
                    )}

                    {/* Delete Button - only if deletable */}
                    {canDelete && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleDelete}
                            title="Delete role"
                            className="h-8 w-8 p-0 text-destructive hover:text-destructive cursor-pointer"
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

/**
 * Get columns based on CRM type
 * Filters columns to show ID for GoDeskless, FreshService ID for Freshservice
 */
export function getRolesColumns(): ColumnDef<RoleRow>[] {
    const crmType = getCrmType();
    
    return baseColumns.filter((column) => {
        const columnId = column.id;
        const accessorKey = (column as any).accessorKey;
        
        // Always include these columns (check both id and accessorKey)
        const alwaysInclude = ["srNo", "name", "source", "actions"];
        if (alwaysInclude.includes(columnId || "") || alwaysInclude.includes(accessorKey || "")) {
            return true;
        }

        // Include ID column only if crmType is GoDeskless
        if (columnId === "id_column" && crmType === "GoDeskless") {
            return true;
        }

        // Include FW_ID column only if crmType is Freshservice
        if (columnId === "fw_id_column" && crmType === "Freshservice") {
            return true;
        }

        return false;
    });
}

// For backward compatibility, default export still uses old approach but filtered
export const rolesColumns: ColumnDef<RoleRow>[] = getRolesColumns();
