// unlink-confirm-dialog.tsx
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
    tasks?: any;
}

export function UnlinkChecklistConfirmDialog({
    open,
    onCancel,
    onConfirm,
    loading,
    tasks
}: Props) {
    return (
        <Dialog open={open} onOpenChange={onCancel}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Unlink Checklist</DialogTitle>
                </DialogHeader>

                <p className="text-sm text-muted-foreground">
                    Do you want to unlink the selected Checklist <b>{tasks?.form_name ?? ""}</b>?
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
                        {loading ? "Unlinking..." : "Unlink"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
