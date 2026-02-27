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
import { STOCK_CURRENT_STATUS_LIST } from "../../lib/stock-utils";
import type { StockItem } from "../../types/stock";

// ============================================================================
// PROPS
// ============================================================================

interface UpdateStockStatusDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    stock: StockItem | null;
    onStatusUpdate: (id: number, status: string) => Promise<void>;
}

// ============================================================================
// COMPONENT
// ============================================================================

export function UpdateStockStatusDialog({
    open,
    onOpenChange,
    stock,
    onStatusUpdate,
}: UpdateStockStatusDialogProps) {
    const [selectedStatus, setSelectedStatus] = React.useState<string | null>(
        null
    );
    const [isSubmitting, setIsSubmitting] = React.useState(false);

    const statusOptions: ComboBoxOption[] = React.useMemo(
        () =>
            STOCK_CURRENT_STATUS_LIST.map((s) => ({
                value: s.value,
                label: s.label,
            })),
        []
    );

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
                    <DialogTitle>Update Stock Status</DialogTitle>
                    <DialogDescription>
                        Change the status of{" "}
                        <span className="font-semibold">
                            {stock?.inv_asset?.name || "this item"}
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
