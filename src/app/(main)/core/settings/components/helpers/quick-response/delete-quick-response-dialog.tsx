"use client";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface Props {
    open: boolean;
    onCancel: () => void;
    onConfirm: () => void;
    loading?: boolean;
    textName?: string; 
}

export function DeleteQuickResponseConfirmDialog({
    open,
    onCancel,
    onConfirm,
    loading,
    textName,
}: Props) {
    return (
        <Dialog open={open} onOpenChange={onCancel}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Delete Response</DialogTitle>
                </DialogHeader>

                <p className="text-sm text-muted-foreground">
                    Do you want to delete the selected response <b>{textName}</b>?
                </p>

                <div className="flex justify-end gap-2 mt-4">
                    <Button variant="outline" onClick={onCancel}>
                        Cancel
                    </Button>
                    <Button
                        variant="destructive"
                        onClick={onConfirm}
                        disabled={loading}
                    >
                        {loading ? "Deleting..." : "Delete"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
