"use client";

import * as React from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Edit, Trash2, ExternalLink } from "lucide-react";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { hasExternalLink, hasAttachment, getAttachmentDisplay } from "../../../lib/kb-utils";
import type { KnowledgeBaseRow } from "../../../types/knowledge-base";

// Define columns for the knowledge base data table
export const knowledgeBaseColumns: ColumnDef<KnowledgeBaseRow>[] = [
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
        size: 40,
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
    // Name Column (kb_name)
    // ============================================================================
    {
        accessorKey: "kb_name",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Name" />
        ),
        cell: ({ row }) => (
            <div className="truncate block font-medium text-foreground max-w-[150px]" title={row.original.kb_name}>
                {row.original.kb_name}
            </div>
        ),
        enableHiding: false,
        size: 180,
    },

    // ============================================================================
    // Link Column (external_kb_link)
    // ============================================================================
    {
        accessorKey: "external_kb_link",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Link" />
        ),
        cell: ({ row }) => {
            const kb = row.original;
            
            if (!hasExternalLink(kb)) {
                return (
                    <div className="text-sm text-muted-foreground">
                        -
                    </div>
                );
            }

            return (
                <a
                    href={kb.external_kb_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 underline cursor-pointer"
                    title={`Open: ${kb.external_kb_link}`}
                >
                    Click Here
                    <ExternalLink className="h-3 w-3" />
                </a>
            );
        },
        enableSorting: false,
        size: 100,
    },

    // ============================================================================
    // Attachment Column
    // ============================================================================
    {
        id: "attachment",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Attachment" />
        ),
        cell: ({ row }) => {
            const kb = row.original;
            
            if (!hasAttachment(kb)) {
                return (
                    <div className="text-sm text-muted-foreground">
                        -
                    </div>
                );
            }

            const attachmentName = getAttachmentDisplay(kb.attachment);
            const attachmentUrl = kb.attachment?.attachment;

            return (
                <a
                    href={attachmentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 underline cursor-pointer max-w-[120px] truncate"
                    title={`Open: ${attachmentName}`}
                >
                    <span className="truncate">{attachmentName}</span>
                    <ExternalLink className="h-3 w-3 flex-shrink-0" />
                </a>
            );
        },
        enableSorting: false,
        size: 140,
    },

    // ============================================================================
    // Tags Column
    // ============================================================================
    {
        accessorKey: "tags",
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Tags" />
        ),
        cell: ({ row }) => {
            const tags = row.original.tags;
            
            if (!tags) {
                return (
                    <div className="text-sm text-muted-foreground">
                        -
                    </div>
                );
            }

            return (
                <div 
                    className="text-sm text-foreground max-w-[200px] truncate" 
                    title={tags}
                >
                    {tags}
                </div>
            );
        },
        enableSorting: false,
        size: 200,
    },

    // ============================================================================
    // Actions Column (Edit/Delete)
    // ============================================================================
    {
        id: "actions",
        header: "Actions",
        cell: ({ row, table }) => {
            const kb = row.original;
            const meta = table.options.meta as any;

            return (
                <div className="flex items-center gap-1">
                    {/* Edit Button */}
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 cursor-pointer"
                        onClick={(e) => {
                            e.stopPropagation();
                            meta?.onEditKB?.(kb);
                        }}
                        title="Edit knowledge base"
                    >
                        <Edit className="h-4 w-4" />
                    </Button>

                    {/* Delete Button */}
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-destructive hover:text-destructive cursor-pointer"
                        onClick={(e) => {
                            e.stopPropagation();
                            meta?.onDeleteKB?.(kb);
                        }}
                        title="Delete knowledge base"
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            );
        },
        enableSorting: false,
        enableHiding: false,
        size: 100,
    },
];

// Type definition for table meta callbacks
export interface KnowledgeBaseTableMeta {
    onEditKB?: (kb: KnowledgeBaseRow) => void;
    onDeleteKB?: (kb: KnowledgeBaseRow) => void;
}