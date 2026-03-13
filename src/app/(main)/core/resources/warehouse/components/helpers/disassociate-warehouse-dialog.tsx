"use client";

import { useEffect, useMemo, useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { getAssignedWarehousesByManager } from "../../services";
import { authUtils } from "@/lib/auth-utils";

interface Props {
    open: boolean;
    onCancel: () => void;
    onConfirm: (selectedWarehouseIds: number[]) => void;
    loading?: boolean;
    managerID: number | null;
    warehouseMaster: { id: number; name: string }[];
}

export function DisaasociatewarehouseMappingDialog({
    open,
    onCancel,
    onConfirm,
    loading,
    managerID,
    warehouseMaster,
}: Props) {
    const token = authUtils.getToken() || "";

    const [assignedIds, setAssignedIds] = useState<number[]>([]);
    const [selected, setSelected] = useState<number[]>([]);
    const [fetching, setFetching] = useState(false);

    /**
     * Fetch Assigned Warehouse IDs
     */
    useEffect(() => {
        if (!open || !managerID) return;

        async function loadAssignedWarehouses() {
            try {
                setFetching(true);

                const res = await getAssignedWarehousesByManager(managerID, token);

                const ids: number[] = (res?.data ?? []).map(Number);

                setAssignedIds(ids);

                //  Do NOT preselect
                setSelected([]);
            } catch (err) {
                console.error("Failed fetching assigned warehouses", err);
            } finally {
                setFetching(false);
            }
        }

        loadAssignedWarehouses();
    }, [open, managerID, token]);

    /**
     * Match MASTER list with assigned IDs
     */
    const visibleWarehouses = useMemo(() => {
        return warehouseMaster.filter((w) => assignedIds.includes(Number(w.id)));
    }, [warehouseMaster, assignedIds]);

    /**
     * Select All Logic
     */
    const allSelected =
        visibleWarehouses.length > 0 &&
        selected.length === visibleWarehouses.length;

    const toggleSelectAll = (checked: boolean) => {
        setSelected(checked ? visibleWarehouses.map((w) => w.id) : []);
    };

    const toggleSingle = (id: number, checked: boolean) => {
        setSelected((prev) =>
            checked ? [...prev, id] : prev.filter((i) => i !== id)
        );
    };

    /**
     * Reset when dialog closes
     */
    useEffect(() => {
        if (!open) {
            setAssignedIds([]);
            setSelected([]);
        }
    }, [open]);

    return (
        <Dialog open={open} onOpenChange={onCancel}>
            <DialogContent className="max-w-3xl p-0 overflow-hidden [&>button]:hidden">
                <DialogHeader className="flex items justify-between px-4 py-4 sm:px-6 sm:py-5 border-b bg-gradient-to-t from-primary/5">

                    {/* Title + Description */}
                    <div className="space-y-1">
                        <DialogTitle className="text-base sm:text-lg font-semibold">
                            Dissociate Mapping?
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

                <div className="px-6 py-1 space-y-4">
                    <p className="text-sm text-muted-foreground">
                        Please select warehouse to dissociate
                    </p>

                    {fetching ? (
                        <p className="text-sm text-muted-foreground">Loading...</p>
                    ) : visibleWarehouses.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            No warehouses mapped to this manager.
                        </p>
                    ) : (
                        <>
                            <div className="flex items-center space-x-3">
                                <Checkbox
                                    checked={allSelected}
                                    onCheckedChange={(c: boolean) => toggleSelectAll(!!c)}
                                />
                                <label className="text-sm font-medium">Select all</label>
                            </div>

                            <div className="border-t" />

                            <div className="space-y-3">
                                {visibleWarehouses.map((warehouse) => (
                                    <div key={warehouse.id} className="flex items-center space-x-3">
                                        <Checkbox
                                            checked={selected.includes(warehouse.id)}
                                            onCheckedChange={(c: boolean) =>
                                                toggleSingle(warehouse.id, !!c)
                                            }
                                        />
                                        <label className="text-sm">{warehouse.name}</label>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </div>

                <div className="flex justify-end gap-3 px-6 py-4 border-t bg-muted/30">
                    <Button variant="outline" onClick={onCancel}>
                        Cancel
                    </Button>

                    <Button
                        variant="destructive"
                        disabled={selected.length === 0 || loading}
                        onClick={() => onConfirm(selected)}
                    >
                        {loading ? "Dissociating..." : "Dissociate"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}