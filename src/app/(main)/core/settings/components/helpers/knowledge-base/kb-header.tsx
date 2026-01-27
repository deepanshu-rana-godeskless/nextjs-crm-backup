"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Plus, CloudUpload, Trash2, BookOpen } from "lucide-react";

interface KnowledgeBaseHeaderProps {
    selectedCount?: number; // Number of selected rows
    isLoading?: boolean; // Loading state for operations
    onAddNew?: () => void; // Callback to open add KB dialog
    onUploadBulk?: () => void; // Callback to open bulk upload dialog
    onDeleteBulk?: () => void; // Callback to open bulk delete dialog
}

export function KnowledgeBaseHeader({
    selectedCount = 0,
    isLoading = false,
    onAddNew,
    onUploadBulk,
    onDeleteBulk,
}: KnowledgeBaseHeaderProps) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-2 w-full py-2 px-1">
            {/* LEFT SIDE: Page Title */}
            <div className="flex items-center gap-2">
                <BookOpen className="w-6 h-6 text-primary flex-shrink-0" />
                <div>
                    <h2 className="text-lg sm:text-xl font-semibold text-foreground">
                        Knowledge Base
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Manage knowledge base articles and resources
                    </p>
                </div>
            </div>

            {/* RIGHT SIDE: Action Buttons */}
            <div className="flex flex-wrap items-center gap-2">

                 {/* Upload Bulk Knowledge Base Button */}
                <Button
                    onClick={onUploadBulk}
                    disabled={isLoading}
                    variant="outline"
                    size="sm"
                    className="h-9 px-3 gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Upload knowledge bases from CSV file"
                >
                    <CloudUpload className="h-4 w-4" />
                    <span className="hidden sm:inline">Upload Bulk Knowledge Base</span>
                    <span className="sm:hidden">Upload Bulk KB</span>
                </Button>

                {/* Add New Knowledge Base Button */}
                <Button
                    onClick={onAddNew}
                    disabled={isLoading}
                    size="sm"
                    className="h-9 px-3 bg-primary hover:bg-primary/90 text-primary-foreground gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Add new knowledge base"
                >
                    <Plus className="h-4 w-4" />
                    <span className="hidden sm:inline">Add Knowledge Base</span>
                    <span className="sm:hidden">Add KB</span>
                </Button>

                {/* Delete Bulk Button */}
                <Button
                    onClick={onDeleteBulk}
                    disabled={selectedCount === 0 || isLoading}
                    variant="outline"
                    size="sm"
                    className="h-9 px-3 gap-2 text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:text-red-300 dark:hover:bg-red-900/20 border-red-200 dark:border-red-800 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:text-muted-foreground disabled:hover:text-muted-foreground disabled:hover:bg-transparent"
                    title={
                        selectedCount === 0
                            ? "Select knowledge bases to delete"
                            : `Delete ${selectedCount} selected knowledge base${selectedCount > 1 ? "s" : ""}`
                    }
                >
                    <Trash2 className="h-4 w-4" />
                    <span className="hidden sm:inline">
                        Delete Bulk {selectedCount > 0 && `(${selectedCount})`}
                    </span>
                    <span className="sm:hidden">
                        Delete {selectedCount > 0 && `(${selectedCount})`}
                    </span>
                </Button>
            </div>
        </div>
    );
}