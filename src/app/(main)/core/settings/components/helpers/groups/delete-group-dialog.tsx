"use client";

import * as React from "react";
import { toast } from "sonner";
import { Loader2, AlertTriangle } from "lucide-react";

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { deleteGroup } from "../../../services";
import type { Group } from "../../../types/groups";

interface DeleteGroupDialogProps {
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    group?: Group;
    onSuccess?: () => void;
}

export function DeleteGroupDialog({
    open = false,
    onOpenChange,
    group,
    onSuccess,
}: DeleteGroupDialogProps) {
    const [isSubmitting, setIsSubmitting] = React.useState(false);

    const handleDelete = async () => {
        const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
        if (!token || !group?.id) {
            toast.error("Missing required information");
            return;
        }

        try {
            setIsSubmitting(true);

            const toastId = toast.loading("Deleting group...");
            const response = await deleteGroup(token, group.id);

            if (!response.status) {
                toast.dismiss(toastId);
                toast.error("Failed to delete group");
                return;
            }

            toast.dismiss(toastId);
            toast.success("Group deleted successfully");
            onOpenChange?.(false);
            onSuccess?.();
        } catch (error) {
            console.error("Error:", error);
            toast.error(error instanceof Error ? error.message : "An unexpected error occurred");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <div className="flex gap-4">
                        <div className="flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 dark:bg-red-900">
                            <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400" />
                        </div>
                        <div>
                            <AlertDialogTitle>Delete Group</AlertDialogTitle>
                            <AlertDialogDescription className="mt-2">
                                Are you sure you want to delete the group{" "}
                                <strong className="text-foreground">"{group?.name || "Unknown"}"</strong>? This action cannot be undone.
                            </AlertDialogDescription>
                        </div>
                    </div>
                </AlertDialogHeader>

                {/* Warning Messages */}
                {group && (
                    <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-md p-3 space-y-1">
                        <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
                            Warning:
                        </p>
                        <ul className="text-sm text-amber-700 dark:text-amber-300 list-disc list-inside space-y-1">
                            <li>All users in this group will be affected</li>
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
                        className="bg-red-600 hover:bg-red-700 text-white gap-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                        Delete Group
                    </AlertDialogAction>
                </div>
            </AlertDialogContent>
        </AlertDialog>
    );
}
