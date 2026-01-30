"use client";

import * as React from "react";
import { toast } from "sonner";
import { Loader2, AlertTriangle, Trash2 } from "lucide-react";

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { deleteKnowledgeBase, bulkDeleteKnowledgeBases } from "../../../services";
import { extractErrorMessage } from "../../../lib/kb-utils";
import type { KnowledgeBase, DeleteKBDialogState } from "../../../types/knowledge-base";

interface DeleteKnowledgeBaseDialogProps {
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    mode?: "single" | "bulk"; // single = delete one, bulk = delete multiple
    kbToDelete?: KnowledgeBase; // For single delete
    kbIdsToDelete?: number[]; // For bulk delete
    kbs?: KnowledgeBase[]; // All KBs (used to display names in bulk delete)
    onSuccess?: () => void;
}

export function DeleteKnowledgeBaseDialog({
    open = false,
    onOpenChange,
    mode = "single",
    kbToDelete,
    kbIdsToDelete,
    kbs,
    onSuccess,
}: DeleteKnowledgeBaseDialogProps) {
    const [isSubmitting, setIsSubmitting] = React.useState(false);

    // Get KB names for bulk delete display
    const kbsToDeleteDisplay = React.useMemo(() => {
        if (mode === "bulk" && kbIdsToDelete && kbs) {
            return kbs.filter((kb) => kbIdsToDelete.includes(kb.id));
        }
        return [];
    }, [mode, kbIdsToDelete, kbs]);

    const handleDelete = async () => {
        const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
        if (!token) {
            toast.error("Missing authentication token");
            return;
        }

        try {
            setIsSubmitting(true);

            if (mode === "single") {
                // Single delete
                if (!kbToDelete?.id) {
                    toast.error("Missing knowledge base information");
                    return;
                }

                const toastId = toast.loading("Deleting knowledge base...");
                const response = await deleteKnowledgeBase(token, kbToDelete.id);

                toast.dismiss(toastId);

                if (!response.status) {
                    const errorMsg = extractErrorMessage(response, "Failed to delete knowledge base");
                    toast.error(errorMsg);
                    return;
                }

                // Success
                const successMsg =
                    response.data?.[0]?.msg || "Knowledge base deleted successfully";
                toast.success(successMsg);
                onOpenChange?.(false);
                onSuccess?.();
            } else {
                // Bulk delete
                if (!kbIdsToDelete || kbIdsToDelete.length === 0) {
                    toast.error("No knowledge bases selected");
                    return;
                }

                const toastId = toast.loading("Deleting knowledge bases...");
                const response = await bulkDeleteKnowledgeBases(token, {
                    kb_ids: kbIdsToDelete,
                });

                toast.dismiss(toastId);

                if (!response.status) {
                    const errorMsg = extractErrorMessage(response, "Failed to delete knowledge bases");
                    toast.error(errorMsg);
                    return;
                }

                // Success
                const successMsg =
                    response.data?.[0]?.msg || "Knowledge bases deleted successfully";
                toast.success(successMsg);
                onOpenChange?.(false);
                onSuccess?.();
            }
        } catch (error) {
            console.error("Error:", error);
            toast.error(error instanceof Error ? error.message : "An unexpected error occurred");
        } finally {
            setIsSubmitting(false);
        }
    };

    // Single delete content
    if (mode === "single") {
        return (
            <AlertDialog open={open} onOpenChange={onOpenChange}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <div className="flex gap-4">
                            <div className="flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 dark:bg-red-900">
                                <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400" />
                            </div>
                            <div>
                                <AlertDialogTitle>Delete Knowledge Base</AlertDialogTitle>
                                <AlertDialogDescription className="mt-2">
                                    Are you sure you want to delete{" "}
                                    <strong className="text-foreground">
                                        "{kbToDelete?.kb_name || "Unknown"}"
                                    </strong>
                                    ? This action cannot be undone.
                                </AlertDialogDescription>
                            </div>
                        </div>
                    </AlertDialogHeader>

                    {/* Warning Messages */}
                    {kbToDelete && (
                        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-md p-3 space-y-1">
                            <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
                                Warning:
                            </p>
                            <ul className="text-sm text-amber-700 dark:text-amber-300 list-disc list-inside space-y-1">
                                <li>This knowledge base will be permanently deleted</li>
                                <li>This action is permanent and cannot be reversed</li>
                            </ul>
                        </div>
                    )}

                    {/* Buttons */}
                    <div className="flex justify-between gap-3">
                        <AlertDialogCancel disabled={isSubmitting} className="cursor-pointer">
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            disabled={isSubmitting}
                            className="bg-red-600 hover:bg-red-700 text-white gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                            Delete Knowledge Base
                        </AlertDialogAction>
                    </div>
                </AlertDialogContent>
            </AlertDialog>
        );
    }

    // Bulk delete content
    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent className="max-w-md">
                <AlertDialogHeader>
                    <div className="flex gap-4">
                        <div className="flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 dark:bg-red-900">
                            <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400" />
                        </div>
                        <div>
                            <AlertDialogTitle>Delete Knowledge Bases</AlertDialogTitle>
                            <AlertDialogDescription className="mt-2">
                                Are you sure you want to delete{" "}
                                <strong className="text-foreground">
                                    {kbIdsToDelete?.length || 0} selected knowledge base
                                    {kbIdsToDelete?.length !== 1 ? "s" : ""}
                                </strong>
                                ? This action cannot be undone.
                            </AlertDialogDescription>
                        </div>
                    </div>
                </AlertDialogHeader>

                {/* Knowledge Bases List */}
                {kbsToDeleteDisplay.length > 0 && (
                    <div className="space-y-2">
                        <p className="text-sm font-medium text-foreground">
                            Knowledge bases to be deleted:
                        </p>
                        <div className="bg-slate-50 dark:bg-slate-900/20 border border-slate-200 dark:border-slate-700 rounded-md">
                            <ScrollArea className="h-[200px] p-2">
                                <div className="space-y-2 pr-2">
                                    {kbsToDeleteDisplay.map((kb) => (
                                        <div
                                            key={kb.id}
                                            className="flex items-start gap-2 text-sm p-2 rounded bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700"
                                        >
                                            <Trash2 className="h-4 w-4 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                                            <div className="flex-1 min-w-0">
                                                <p className="font-medium text-foreground truncate">
                                                    {kb.kb_name}
                                                </p>
                                                {kb.tags && (
                                                    <p className="text-xs text-muted-foreground truncate">
                                                        {kb.tags}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </ScrollArea>
                        </div>
                    </div>
                )}

                {/* Warning Messages */}
                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-md p-3 space-y-1">
                    <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
                        Warning:
                    </p>
                    <ul className="text-sm text-amber-700 dark:text-amber-300 list-disc list-inside space-y-1">
                        <li>All selected knowledge bases will be permanently deleted</li>
                        <li>This action is permanent and cannot be reversed</li>
                    </ul>
                </div>

                {/* Buttons */}
                <div className="flex justify-between gap-3">
                    <AlertDialogCancel disabled={isSubmitting} className="cursor-pointer">
                        Cancel
                    </AlertDialogCancel>
                    <AlertDialogAction
                        onClick={handleDelete}
                        disabled={isSubmitting}
                        className="bg-red-600 hover:bg-red-700 text-white gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                        Delete Knowledge Bases
                    </AlertDialogAction>
                </div>
            </AlertDialogContent>
        </AlertDialog>
    );
}
