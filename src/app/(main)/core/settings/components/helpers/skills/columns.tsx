"use client";

import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Trash2, Edit } from "lucide-react";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { getCrmType } from "../../../lib/settings-config";
import type { SkillRow } from "../../../types/skills";

/**
 * Calculate serial number for skills
 */
export function calculateSkillSerialNumber(index: number, currentPage: number, pageSize: number = 20): number {
    return (currentPage - 1) * pageSize + index + 1;
}

/**
 * Define columns for the skills data table
 * Sr.No, Name, Status, Actions (conditional)
 */
const baseColumns: ColumnDef<SkillRow>[] = [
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
            <div className="truncate block font-medium max-w-[200px]">
                {row.original.name || "Not Available"}
            </div>
        ),
        enableHiding: false,
        size: 250,
    },

    // ============================================================================
    // Status Column (Switch for is_active)
    // ============================================================================
    {
        accessorKey: "is_active",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Status" />
        ),
        cell: ({ row, table }) => {
            const isActive = row.original.is_active;
            const meta = table?.options?.meta as any;

            const handleToggleStatus = async () => {
                if (meta?.onToggleStatus) {
                    meta.onToggleStatus(row.original, !isActive);
                } else {
                    toast.info("Status toggle functionality not available");
                }
            };

            return (
                <div className="flex items-center gap-2">
                    <Switch
                        checked={isActive}
                        onCheckedChange={handleToggleStatus}
                        disabled={false} // You can add logic here to disable based on permissions
                    />
                    <span className="text-sm text-muted-foreground">
                        {isActive ? "Active" : "Inactive"}
                    </span>
                </div>
            );
        },
        enableSorting: true,
        size: 150,
    },

    // ============================================================================
    // Actions Column (Conditional: visible only for GoDeskless CRM)
    // ============================================================================
    {
        id: "actions",
        header: "Actions",
        size: 120,
        cell: ({ row, table }) => {
            const meta = table?.options?.meta as any;
            const crmType = getCrmType();
            const isGoDeskless = crmType === "GoDeskless";

            if (!isGoDeskless) return null;

            const handleEdit = () => {
                if (meta?.onEditSkill) {
                    meta.onEditSkill(row.original);
                } else {
                    toast.info("Edit functionality not available");
                }
            };

            const handleDelete = () => {
                if (meta?.onDeleteSkill) {
                    meta.onDeleteSkill(row.original);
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
                        title="Edit skill"
                        className="h-8 w-8 p-0 cursor-pointer"
                    >
                        <Edit className="h-4 w-4" />
                    </Button>

                    {/* Delete Button */}
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleDelete}
                        title="Delete skill"
                        className="h-8 w-8 p-0 text-destructive hover:text-destructive cursor-pointer"
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            );
        },
        enableSorting: false,
        enableHiding: false,
    },
];

/**
 * Get columns based on CRM type
 * For skills, actions column is only visible for GoDeskless CRM
 */
export function getSkillsColumns(): ColumnDef<SkillRow>[] {
    const crmType = getCrmType();

    return baseColumns.filter((column) => {
        const columnId = column.id;
        const accessorKey = (column as any).accessorKey;

        // Always include these columns (check both id and accessorKey)
        const alwaysInclude = ["srNo", "name", "is_active"];
        if (alwaysInclude.includes(columnId || "") || alwaysInclude.includes(accessorKey || "")) {
            return true;
        }

        // Include Actions column only if crmType is GoDeskless
        if (columnId === "actions" && crmType === "GoDeskless") {
            return true;
        }

        return false;
    });
}

// For backward compatibility, default export
export const skillsColumns: ColumnDef<SkillRow>[] = getSkillsColumns();