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
            <DialogContent className="max-w-3xl p-0 overflow-hidden [&>button]:hidden">
                <DialogHeader className="flex items justify-between px-4 py-4 sm:px-6 sm:py-5 border-b bg-gradient-to-t from-primary/5">

                    {/* Title + Description */}
                    <div className="space-y-1">
                        <DialogTitle className="text-base sm:text-lg font-semibold">
                            Dissociate Field Resource?
                        </DialogTitle>


                    </div>

                    {/* Close Button */}
                    <Button
                        variant="ghost"
                        size="icon"
                        className="absolute right-4 top-4"
                        onClick={onCancel}
                    >
                        ✕
                    </Button>
                </DialogHeader>
                {/* <DialogHeader className="flex items justify-between px-4 py-4 sm:px-6 sm:py-5 border-b bg-gradient-to-t from-primary/5">
                    <DialogTitle>Dissociate Field Resource?</DialogTitle>
                </DialogHeader> */}
                <div className="gap-3 px-4 py-4 pt-1">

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
                            {loading ? "Dissociating..." : "Dissociate"}
                        </Button>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
