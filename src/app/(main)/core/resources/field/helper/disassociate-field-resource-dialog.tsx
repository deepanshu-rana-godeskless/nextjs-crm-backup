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
    agentName?: string;
    resourceName?: string;
}

export function DisaasociateFieldResourceDialog({
    open,
    onCancel,
    onConfirm,
    loading,
    agentName,
    resourceName,
}: Props) {
    return (
        <Dialog open={open} onOpenChange={onCancel}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Dissociate Field Resource?</DialogTitle>
                </DialogHeader>

                <p className="text-sm text-muted-foreground">
                    Do you want to dissociate the resource<b> {resourceName}</b> from <b>{agentName}</b>?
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
