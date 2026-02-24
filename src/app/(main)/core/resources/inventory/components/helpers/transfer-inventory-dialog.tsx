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
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";
import { Loader2, Info, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import {
    getResourceList,
    getTransferAssets,
    allocateAssetToResource,
} from "../../services/index";
import type {
    ResourceListItem,
    ResourceInventoryItem,
    TransferAssetItem,
} from "../../types/resource-inventory";

// ============================================================================
// PROPS
// ============================================================================

interface TransferInventoryDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    inventoryItem: ResourceInventoryItem | null;
    onSuccess: () => Promise<void>;
}

// ============================================================================
// HELPERS
// ============================================================================

function isAssetDisabled(asset: TransferAssetItem): boolean {
    return (
        asset.asset_status === "Ready to Deploy" ||
        asset.asset_status === "In Transit" ||
        asset.is_inv_transfer_check === false
    );
}

function getDisabledReason(asset: TransferAssetItem): string {
    if (asset.is_inv_transfer_check === false) {
        return "The resource already has this product, so it cannot be added again.";
    }
    if (asset.asset_status === "Ready to Deploy") {
        return "This asset cannot be transferred because it is Ready to Deploy.";
    }
    if (asset.asset_status === "In Transit") {
        return "This asset cannot be transferred because it is In Transit.";
    }
    return "";
}

// ============================================================================
// COMPONENT
// ============================================================================

export function TransferInventoryDialog({
    open,
    onOpenChange,
    inventoryItem,
    onSuccess,
}: TransferInventoryDialogProps) {
    // Resource list
    const [resources, setResources] = React.useState<ResourceListItem[]>([]);
    const [loadingResources, setLoadingResources] = React.useState(false);
    const [selectedResourceId, setSelectedResourceId] = React.useState<string | null>(null);

    // Transfer assets
    const [transferAssets, setTransferAssets] = React.useState<TransferAssetItem[]>([]);
    const [loadingAssets, setLoadingAssets] = React.useState(false);

    // Selected assets (multi-select via checkboxes)
    const [selectedAssetIds, setSelectedAssetIds] = React.useState<Set<number>>(new Set());

    // Submitting
    const [submitting, setSubmitting] = React.useState(false);

    // ========================================================================
    // COMPUTED
    // ========================================================================

    // Filter out the current row's resource from the dropdown
    const resourceOptions: ComboBoxOption[] = React.useMemo(() => {
        const currentResourceId = inventoryItem?.resource_details?.id;
        return resources
            .filter((r) => r.id !== currentResourceId)
            .map((r) => ({ value: String(r.id), label: r.name }));
    }, [resources, inventoryItem]);

    // Selectable (non-disabled) assets
    const selectableAssets = React.useMemo(
        () => transferAssets.filter((a) => !isAssetDisabled(a)),
        [transferAssets]
    );

    const allSelectableChecked =
        selectableAssets.length > 0 &&
        selectableAssets.every((a) => selectedAssetIds.has(a.id));

    // ========================================================================
    // FETCH RESOURCES on open
    // ========================================================================

    React.useEffect(() => {
        if (!open || !inventoryItem) return;

        const fetchResources = async () => {
            const token = localStorage.getItem("token");
            if (!token) return;
            setLoadingResources(true);
            try {
                const res = await getResourceList(token);
                if (res.status && res.data?.[0]) {
                    setResources(res.data[0]);
                }
            } catch (err: any) {
                console.error("Failed to fetch resources:", err);
            } finally {
                setLoadingResources(false);
            }
        };
        fetchResources();
    }, [open, inventoryItem]);

    // ========================================================================
    // FETCH TRANSFER ASSETS when resource selected
    // ========================================================================

    const handleResourceChange = async (value: string | null) => {
        setSelectedResourceId(value);
        setTransferAssets([]);
        setSelectedAssetIds(new Set());

        if (!value || !inventoryItem) return;

        const token = localStorage.getItem("token");
        if (!token) return;

        setLoadingAssets(true);
        try {
            const res = await getTransferAssets(
                token,
                inventoryItem.asset_code,
                inventoryItem.resource_details.id,
                Number(value)
            );
            if (res.status && res.data) {
                setTransferAssets(res.data);
            }
        } catch (err: any) {
            console.error("Failed to fetch transfer assets:", err);
            toast.error("Failed to fetch available stock");
        } finally {
            setLoadingAssets(false);
        }
    };

    // ========================================================================
    // CHECKBOX HANDLERS
    // ========================================================================

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            setSelectedAssetIds(new Set(selectableAssets.map((a) => a.id)));
        } else {
            setSelectedAssetIds(new Set());
        }
    };

    const handleToggleAsset = (id: number) => {
        setSelectedAssetIds((prev) => {
            const next = new Set(prev);
            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }
            return next;
        });
    };

    // ========================================================================
    // SUBMIT
    // ========================================================================

    const handleTransfer = async () => {
        if (!selectedResourceId || selectedAssetIds.size === 0) return;

        const token = localStorage.getItem("token");
        if (!token) {
            toast.error("No access token found");
            return;
        }

        setSubmitting(true);
        const toastId = toast.loading("Transferring inventory...");

        try {
            const res = await allocateAssetToResource(token, {
                resource_id: Number(selectedResourceId),
                asset_list: Array.from(selectedAssetIds),
            });

            if (res.status && res.data?.[0]?.success) {
                toast.success("Inventory transferred successfully", { id: toastId });
                onOpenChange(false);
                resetState();
                await onSuccess();
            } else {
                toast.error("Failed to transfer inventory", { id: toastId });
            }
        } catch (err: any) {
            console.error("Transfer error:", err);
            toast.error(err.message || "Failed to transfer inventory", { id: toastId });
        } finally {
            setSubmitting(false);
        }
    };

    // ========================================================================
    // RESET
    // ========================================================================

    const resetState = () => {
        setSelectedResourceId(null);
        setResources([]);
        setTransferAssets([]);
        setSelectedAssetIds(new Set());
    };

    const handleOpenChange = (isOpen: boolean) => {
        onOpenChange(isOpen);
        if (!isOpen) resetState();
    };

    // ========================================================================
    // RENDER
    // ========================================================================

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col">
                <DialogHeader>
                    <DialogTitle>Transfer Inventory</DialogTitle>
                    <DialogDescription>
                        Transfer stock from the current resource to another
                        resource, storage unit, or vehicle.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex-1 overflow-hidden flex flex-col gap-4 p-1">
                    {/* Info Banner */}
                    <Alert>
                        <Info className="h-4 w-4" />
                        <AlertDescription>
                            Select stock from the list below and transfer it to
                            the resource selected in the dropdown.
                        </AlertDescription>
                    </Alert>

                    {/* Warning Banner */}
                    <Alert variant="destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription>
                            Disabled assets cannot be moved as they are either
                            Ready to Deploy, In Transit, or already exist on the
                            target resource.
                        </AlertDescription>
                    </Alert>

                    {/* Resource ComboBox */}
                    <div className="w-full">
                        <p className="text-sm font-medium mb-1.5">Select Target Resource</p>
                        <ComboBox
                            options={resourceOptions}
                            value={selectedResourceId}
                            onChange={handleResourceChange}
                            placeholder="Select Target Resource"
                            disabled={loadingResources || submitting}
                        />
                    </div>

                    {/* Stock List */}
                    {selectedResourceId && (
                        <ScrollArea className="flex-1 min-h-0 max-h-[340px] rounded-md border p-3">
                            {loadingAssets ? (
                                <div className="space-y-3">
                                    {[...Array(4)].map((_, i) => (
                                        <Skeleton key={i} className="h-8 w-full" />
                                    ))}
                                </div>
                            ) : transferAssets.length === 0 ? (
                                <p className="text-sm text-muted-foreground text-center py-6">
                                    No stock available for transfer.
                                </p>
                            ) : (
                                <div className="space-y-2">
                                    {/* Select All */}
                                    <div className="flex items-center gap-2 pb-2 border-b">
                                        <Checkbox
                                            id="select-all-stock"
                                            checked={allSelectableChecked}
                                            onCheckedChange={handleSelectAll}
                                            disabled={
                                                selectableAssets.length === 0 ||
                                                submitting
                                            }
                                        />
                                        <label
                                            htmlFor="select-all-stock"
                                            className="text-sm font-medium cursor-pointer"
                                        >
                                            Select All Stock
                                        </label>
                                    </div>

                                    {/* Individual items */}
                                    {transferAssets.map((asset) => {
                                        const disabled = isAssetDisabled(asset);
                                        const reason = getDisabledReason(asset);

                                        const row = (
                                            <div
                                                key={asset.id}
                                                className={`flex items-center gap-2 py-1.5 px-1 rounded ${
                                                    disabled
                                                        ? "opacity-50 cursor-not-allowed"
                                                        : "cursor-pointer hover:bg-muted/50"
                                                }`}
                                                onClick={() => {
                                                    if (!disabled)
                                                        handleToggleAsset(
                                                            asset.id
                                                        );
                                                }}
                                            >
                                                <Checkbox
                                                    checked={selectedAssetIds.has(
                                                        asset.id
                                                    )}
                                                    onCheckedChange={() =>
                                                        handleToggleAsset(
                                                            asset.id
                                                        )
                                                    }
                                                    disabled={
                                                        disabled || submitting
                                                    }
                                                />
                                                <span className="text-sm">
                                                    {asset.name} —{" "}
                                                    <span className="text-muted-foreground">
                                                        {asset.serial_no}
                                                    </span>
                                                </span>
                                            </div>
                                        );

                                        if (disabled && reason) {
                                            return (
                                                <TooltipProvider
                                                    key={asset.id}
                                                >
                                                    <Tooltip>
                                                        <TooltipTrigger asChild>
                                                            {row}
                                                        </TooltipTrigger>
                                                        <TooltipContent>
                                                            <p>{reason}</p>
                                                        </TooltipContent>
                                                    </Tooltip>
                                                </TooltipProvider>
                                            );
                                        }

                                        return row;
                                    })}
                                </div>
                            )}
                        </ScrollArea>
                    )}
                </div>

                <DialogFooter className="sm:justify-between">
                    <Button
                        variant="outline"
                        onClick={() => handleOpenChange(false)}
                        disabled={submitting}
                        className="cursor-pointer"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleTransfer}
                        disabled={
                            selectedAssetIds.size === 0 ||
                            !selectedResourceId ||
                            submitting
                        }
                        className="cursor-pointer"
                    >
                        {submitting && (
                            <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                        )}
                        Transfer Inventory
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
