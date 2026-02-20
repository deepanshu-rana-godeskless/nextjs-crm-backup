"use client";

import * as React from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ComboBox, type ComboBoxOption } from "@/components/ui/combobox";
import { Loader2 } from "lucide-react";
import { CURRENT_STATUS_LIST } from "../../lib/assets-utils";
import type { AssetStock } from "../../types/assets";

// ============================================================================
// PROPS
// ============================================================================

interface UpdateStatusDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    stock: AssetStock | null;
    onStatusUpdate: (id: number, status: string) => Promise<void>;
}

// ============================================================================
// COMPONENT
// ============================================================================

export function UpdateStatusDialog({
    open,
    onOpenChange,
    stock,
    onStatusUpdate,
}: UpdateStatusDialogProps) {
    const [selectedStatus, setSelectedStatus] = React.useState<string | null>(
        null
    );
    const [isSubmitting, setIsSubmitting] = React.useState(false);

    // Status combo box options
    const statusOptions: ComboBoxOption[] = React.useMemo(
        () =>
            CURRENT_STATUS_LIST.map((s) => ({
                value: s.value,
                label: s.label,
            })),
        []
    );

    // Reset state when dialog opens/closes
    React.useEffect(() => {
        if (!open) {
            setSelectedStatus(null);
        }
    }, [open]);

    const handleUpdate = async () => {
        if (!stock || !selectedStatus) return;

        setIsSubmitting(true);
        try {
            await onStatusUpdate(stock.id, selectedStatus);
            onOpenChange(false);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleClose = (isOpen: boolean) => {
        if (!isSubmitting) onOpenChange(isOpen);
    };

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Update Asset Status</DialogTitle>
                    <DialogDescription>
                        Change the status of{" "}
                        <span className="font-semibold">
                            {stock?.inv_asset?.name || "this asset"}
                        </span>
                        . Current status:{" "}
                        <span className="font-semibold">
                            {stock?.current_status || "-"}
                        </span>
                    </DialogDescription>
                </DialogHeader>

                <div className="py-4 space-y-2">
                    <label className="text-sm font-medium">New Status</label>
                    <ComboBox
                        options={statusOptions}
                        value={selectedStatus}
                        onChange={setSelectedStatus}
                        placeholder="Select new status"
                        disabled={isSubmitting}
                    />
                </div>

                <DialogFooter className="gap-2 sm:justify-between">
                    <Button
                        variant="outline"
                        onClick={() => handleClose(false)}
                        disabled={isSubmitting}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleUpdate}
                        disabled={!selectedStatus || isSubmitting}
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Updating...
                            </>
                        ) : (
                            "Update Status"
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
