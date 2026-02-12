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
}

export function ConfirmRemoveProfileDialog({
    open,
    onCancel,
    onConfirm,
    loading,
}: Props) {
    return (
        <Dialog open={open} onOpenChange={onCancel}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Remove Profile Picture</DialogTitle>
                </DialogHeader>

                <p className="text-sm text-muted-foreground">
                    Do you want to remove Profile Picture?
                </p>

                <div className="flex justify-end gap-2 mt-4">
                    <Button variant="outline" className="cursor-pointer" onClick={onCancel}>
                        Cancel
                    </Button>
                    <Button
                        variant="destructive"
                        className="cursor-pointer"
                        onClick={onConfirm}
                        disabled={loading}
                    >
                        {loading ? "Removing..." : "Remove"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
