"use client";

import * as React from "react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";

import { KnowledgeBaseHeader } from "../helpers/knowledge-base/kb-header";
import { KnowledgeBaseDataTable } from "../helpers/knowledge-base/kb-data-table";
import { DeleteKnowledgeBaseDialog } from "../helpers/knowledge-base/kb-delete-dialog";
import { AddKnowledgeBaseDialog } from "../helpers/knowledge-base/add-kb-dialog";
import { BulkUploadKnowledgeBaseDialog } from "../helpers/knowledge-base/bulk-upload-kb-dialog";
import {
    getKnowledgeBasesList,
} from "../../services";
import { extractErrorMessage } from "../../lib/kb-utils";
import type { KnowledgeBase, KnowledgeBaseViewState, DeleteKBDialogState } from "../../types/knowledge-base";

interface DialogState {
    addKB: {
        open: boolean;
        mode: "create" | "edit";
        kbToEdit?: KnowledgeBase;
    };
    bulkUpload: {
        open: boolean;
    };
    deleteKB: DeleteKBDialogState;
}

export default function KnowledgeBaseView() {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

    // Main state
    const [state, setState] = React.useState<KnowledgeBaseViewState>({
        kbs: [],
        loading: true,
        currentPage: 1,
        totalPages: 1,
        totalCount: 0,
    });
    
    // Track if this is the initial load (show loading) vs silent updates (no loading)
    const [initialLoading, setInitialLoading] = React.useState(true);

    // Dialog state
    const [dialogs, setDialogs] = React.useState<DialogState>({
        addKB: { open: false, mode: "create" },
        bulkUpload: { open: false },
        deleteKB: { open: false, mode: "single" },
    });

    // Selection state
    const [selectedCount, setSelectedCount] = React.useState(0);
    const [selectedIds, setSelectedIds] = React.useState<number[]>([]);

    // Fetch knowledge bases list
    const fetchKBList = React.useCallback(async (page: number = 1, silentUpdate: boolean = false) => {
        if (!token) {
            toast.error("No access token found");
            return;
        }

        try {
            // Only show loading state on initial load, not on silent updates
            if (!silentUpdate) {
                setState((prev) => ({ ...prev, loading: true }));
            }

            const response = await getKnowledgeBasesList(token, page);

            if (!response.status || !response.data?.[0]) {
                const errorMsg = extractErrorMessage(response, "Failed to fetch knowledge bases");
                if (!silentUpdate) {
                    toast.error(errorMsg);
                }
                setState((prev) => ({
                    ...prev,
                    loading: false,
                    kbs: [],
                    totalPages: 1,
                    totalCount: 0,
                }));
                return;
            }

            const data = response.data[0];
            setState((prev) => ({
                ...prev,
                kbs: data.results || [],
                currentPage: page,
                totalPages: data.total_pages || 1,
                totalCount: data.count || 0,
                loading: false,
            }));
            
            // Mark initial loading as complete
            if (initialLoading) {
                setInitialLoading(false);
            }
        } catch (error) {
            console.error("Error fetching knowledge bases:", error);
            if (!silentUpdate) {
                toast.error("Failed to fetch knowledge bases");
            }
            setState((prev) => ({
                ...prev,
                loading: false,
                kbs: [],
                totalPages: 1,
                totalCount: 0,
            }));
        }
    }, [token, initialLoading]);

    // Load data on mount
    React.useEffect(() => {
        fetchKBList(1);
    }, [fetchKBList]);

    // Handle page change
    const handlePageChange = React.useCallback((newPage: number) => {
        fetchKBList(newPage);
    }, [fetchKBList]);

    // Handle selection change
    const handleSelectionChange = React.useCallback((count: number, ids: number[]) => {
        setSelectedCount(count);
        setSelectedIds(ids);
    }, []);

    // Handle add new KB
    const handleAddNew = React.useCallback(() => {
        setDialogs((prev) => ({
            ...prev,
            addKB: { open: true, mode: "create" },
        }));
    }, []);

    // Handle edit KB
    const handleEditKB = React.useCallback((kb: KnowledgeBase) => {
        setDialogs((prev) => ({
            ...prev,
            addKB: { open: true, mode: "edit", kbToEdit: kb },
        }));
    }, []);

    // Handle upload bulk
    const handleUploadBulk = React.useCallback(() => {
        setDialogs((prev) => ({
            ...prev,
            bulkUpload: { open: true },
        }));
    }, []);

    // Handle single delete
    const handleDeleteKB = React.useCallback((kb: KnowledgeBase) => {
        setDialogs((prev) => ({
            ...prev,
            deleteKB: {
                open: true,
                mode: "single",
                kbToDelete: kb,
                isDeleting: false,
            },
        }));
    }, []);

    // Handle bulk delete
    const handleDeleteBulk = React.useCallback(() => {
        if (selectedIds.length === 0) {
            toast.info("Please select knowledge bases to delete");
            return;
        }

        setDialogs((prev) => ({
            ...prev,
            deleteKB: {
                open: true,
                mode: "bulk",
                kbIdsToDelete: selectedIds,
                isDeleting: false,
            },
        }));
    }, [selectedIds]);

    // Handle delete success
    const handleDeleteSuccess = React.useCallback(() => {
        // Clear selection
        setSelectedCount(0);
        setSelectedIds([]);
        
        // Silently refresh list (no loading state, no toast)
        fetchKBList(state.currentPage, true);
        
        // Close dialog
        setDialogs((prev) => ({
            ...prev,
            deleteKB: { open: false, mode: "single" },
        }));
    }, [fetchKBList, state.currentPage]);

    // Handle dialog close functions
    const handleCloseAddKB = React.useCallback(() => {
        setDialogs((prev) => ({
            ...prev,
            addKB: { open: false, mode: "create" },
        }));
    }, []);

    const handleCloseBulkUpload = React.useCallback(() => {
        setDialogs((prev) => ({
            ...prev,
            bulkUpload: { open: false },
        }));
    }, []);

    const handleCloseDeleteKB = React.useCallback(() => {
        setDialogs((prev) => ({
            ...prev,
            deleteKB: { open: false, mode: "single" },
        }));
    }, []);

    // Handle success callbacks (refresh data silently)
    const handleSuccess = React.useCallback(() => {
        fetchKBList(state.currentPage, true);
    }, [fetchKBList, state.currentPage]);

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="px-1 sm:px-3 py-1 sm:py-2 flex-shrink-0">
                <KnowledgeBaseHeader
                    selectedCount={selectedCount}
                    isLoading={state.loading}
                    onAddNew={handleAddNew}
                    onUploadBulk={handleUploadBulk}
                    onDeleteBulk={handleDeleteBulk}
                />
            </div>

            {/* Data Table */}
                    <KnowledgeBaseDataTable
                        data={state.kbs}
                        currentPage={state.currentPage}
                        totalPages={state.totalPages}
                        totalCount={state.totalCount}
                        loading={state.loading}
                        onPageChange={handlePageChange}
                        onEditKB={handleEditKB}
                        onDeleteKB={handleDeleteKB}
                        onSelectionChange={handleSelectionChange}
                    />

            {/* Delete Dialog */}
            <DeleteKnowledgeBaseDialog
                open={dialogs.deleteKB.open}
                onOpenChange={handleCloseDeleteKB}
                mode={dialogs.deleteKB.mode}
                kbToDelete={dialogs.deleteKB.kbToDelete}
                kbIdsToDelete={dialogs.deleteKB.kbIdsToDelete}
                kbs={state.kbs}
                onSuccess={handleDeleteSuccess}
            />

            {/* Add/Edit KB Dialog */}
            <AddKnowledgeBaseDialog
                open={dialogs.addKB.open}
                onOpenChange={handleCloseAddKB}
                mode={dialogs.addKB.mode}
                kbToEdit={dialogs.addKB.kbToEdit}
                onSuccess={handleSuccess}
            />

            {/* Bulk Upload Dialog */}
            <BulkUploadKnowledgeBaseDialog
                open={dialogs.bulkUpload.open}
                onOpenChange={handleCloseBulkUpload}
                onUploadSuccess={handleSuccess}
            />
        </div>
    );
}