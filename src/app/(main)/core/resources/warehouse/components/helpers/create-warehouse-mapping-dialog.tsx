"use client";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ComboBox, ComboBoxOption } from "@/components/ui/combobox";
import { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import { getAssignedWarehousesByManager } from "../../services";
import { authUtils } from "@/lib/auth-utils";

interface Props {
    open: boolean;
    onClose: () => void;
    loading?: boolean;

    mobileResource: any[];
    agents: any[];

    onCreate: (data: {
        warehouse_manager_id?: number | null;
        warehouse_id?: [number];
        is_active?: boolean | null;
    }) => void;
}

export function CreateWarehouseMappingDialog({
    open,
    onClose,
    loading,
    mobileResource,
    agents,
    onCreate,
}: Props) {
    const [agent, setAgent] = useState<string | null>(null);
    const [resource, setResource] = useState<string | null>(null);

    const [agentError, setAgentError] = useState<string | null>(null);
    const [resourceError, setResourceError] = useState<string | null>(null);
    const [filteredResources, setFilteredResources] = useState<any[]>([]);
    // Build ComboBox options
    const token = authUtils.getToken() || "";

    const fieldAgentOptions: ComboBoxOption[] =
        agents?.map((a) => ({
            value: String(a.warehouse_manager_id),
            label: a.user__full_name,
        })) ?? [];

    useEffect(() => {
        setResource(null);
        setResourceError(null);
        if (!agent) {
            setFilteredResources(mobileResource);
            return;
        }

        async function loadAssignedWarehouses() {
            try {

                const res = await getAssignedWarehousesByManager(Number(agent), token);

                const assignedIds: number[] = (res?.data ?? []).map(Number);

                const unassigned = mobileResource.filter(
                    (warehouse) => !assignedIds.includes(Number(warehouse.id))
                );

                setFilteredResources(unassigned);
            } catch (err) {
                console.error("Failed fetching assigned warehouses", err);
                setFilteredResources(mobileResource);
            }
        }

        loadAssignedWarehouses();
    }, [agent, mobileResource, token]);

    const mobileResourceOptions: ComboBoxOption[] =
        filteredResources?.map((r) => ({
            value: String(r.id),
            label: r.name,
        })) ?? [];

    // Reset form whenever dialog opens
    useEffect(() => {
        if (open) {
            setAgent(null);
            setResource(null);
            setAgentError(null);
            setResourceError(null);
        }
    }, [open]);

    const handleSubmit = () => {
        let valid = true;

        if (!agent) {
            setAgentError("Manager is required");
            valid = false;
        }

        if (!resource) {
            setResourceError("Warehouse is required");
            valid = false;
        }

        if (!valid) return;
        onCreate({
            warehouse_manager_id: agent ? parseInt(agent) : null,
            warehouse_id: [Number(resource)],
            is_active: true,
        });
    };

    const handleReset = () => {
        setAgent(null);
        setResource(null);
        setAgentError(null);
        setResourceError(null);
    };
    const shouldShowResource =
        !agent || (agent && filteredResources.length > 0);
    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-3xl p-0 overflow-hidden [&>button]:hidden">
                <DialogHeader className="flex items justify-between px-4 py-4 sm:px-6 sm:py-5 border-b bg-gradient-to-t from-primary/5">

                    {/* Title + Description */}
                    <div className="space-y-1">
                        <DialogTitle className="text-base sm:text-lg font-semibold">
                            Map warehouse Manager
                        </DialogTitle>

                        <DialogDescription className="text-sm text-muted-foreground leading-relaxed">
                            Add the warehouse manager details below
                        </DialogDescription>
                    </div>

                    {/* Close Button */}
                    <Button
                        variant="ghost"
                        size="icon"
                        className="absolute right-4 top-4"
                        onClick={onClose}
                    >
                        ✕
                    </Button>
                </DialogHeader>

                {/* BODY */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 px-4 py-4">
                    {/* Warehouse Manager */}
                    <div>
                        <Label className="text-sm font-medium mb-2">
                            Warehouse Manager <span className="text-red-500">*</span>
                        </Label>

                        <ComboBox
                            options={fieldAgentOptions}
                            value={agent}
                            onChange={(val) => {
                                setAgent(val);
                                setAgentError(null);
                            }}
                            placeholder="Select Warehouse Manager"
                        />

                        {agentError && (
                            <p className="text-sm text-red-500 mt-1">{agentError}</p>
                        )}

                        {/* MESSAGE NOW ALIGNS UNDER MANAGER */}
                        {!shouldShowResource && (
                            <p className="text-sm text-red-500 mt-2 whitespace-nowrap">
                                No warehouses are available to assign to the selected manager.
                            </p>
                        )}
                    </div>

                    {/* Warehouse (only when available) */}
                    {shouldShowResource && (
                        <div>
                            <Label className="text-sm font-medium mb-2">
                                Warehouse <span className="text-red-500">*</span>
                            </Label>

                            <ComboBox
                                options={mobileResourceOptions}
                                value={resource}
                                onChange={(val) => {
                                    setResource(val);
                                    setResourceError(null);
                                }}
                                placeholder="Select Warehouse"
                            />

                            {resourceError && (
                                <p className="text-sm text-red-500 mt-1">{resourceError}</p>
                            )}
                        </div>
                    )}
                </div>

                <div className="flex justify-end gap-3 px-6 py-4 border-t">
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>

                    <Button onClick={handleSubmit} disabled={
                        loading ||
                        (agent && filteredResources.length === 0) ||
                        !resource
                    }>
                        {loading ? "Creating..." : "Create"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
