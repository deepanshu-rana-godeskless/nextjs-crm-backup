"use client";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { ComboBox, ComboBoxOption } from "@/components/ui/combobox";
import { useEffect, useState } from "react";

interface Props {
    open: boolean;
    onClose: () => void;
    loading?: boolean;

    resourceTypes: any[];   // API list
    locations: any[];       // API list

    initialData?: {
        name?: string;
        description?: string | null;
        type?: number | null;
        location?: number | null;
        id?: string | number | null;
        resource_id?: string | number | null;
    };

    onUpdate: (data: {
        name: string;
        description: string | null;
        invresource_type?: number | null;
        location_id?: number | null;
        id?: string | number | null;
        resource_id?: string | number | null;
    }) => void;
}

export function UpdateResourcesDialog({
    open,
    onClose,
    loading,
    initialData,
    resourceTypes,
    locations,
    onUpdate,
}: Props) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState<string | null>("");

    const [type, setType] = useState<string | null>(null);
    const [location, setLocation] = useState<string | null>(null);

    // Convert API → ComboBox format
    const typeOptions: ComboBoxOption[] =
        resourceTypes?.map((t) => ({
            value: String(t.id),
            label: t.name,
        })) ?? [];

    const locationOptions: ComboBoxOption[] =
        locations?.map((l) => ({
            value: String(l.id),
            label: l.name,
        })) ?? [];

    // Prefill data when dialog opens
    useEffect(() => {
        setName(initialData?.name ?? "");
        setDescription(initialData?.description ?? "");
        setType(initialData?.type ? String(initialData.type) : null);
        setLocation(initialData?.location ? String(initialData.location) : null);
    }, [initialData]);


    const handleSubmit = () => {
        onUpdate({
            id: initialData?.id,
            name,
            description: description || null,
            invresource_type: type ? Number(type) : null,
            location_id: location ? Number(location) : null,
            resource_id: initialData?.resource_id ?? null,
        });
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-3xl p-0 overflow-hidden [&>button]:hidden">
                {/* HEADER */}
                <DialogHeader className="flex items justify-between px-4 py-3 sm:px-6 sm:py-4 border-b from-primary/5 bg-gradient-to-t">
                    <DialogTitle className="text">
                        <div className="flex items-center gap-3 ">
                            <span className="text-base sm:text-lg font-semibold">
                                Update Service Catalog
                            </span>
                        </div>
                    </DialogTitle>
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
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
                    {/* Name */}
                    <div>
                        <label className="text-sm font-medium">Resource Name *</label>
                        <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={50} />
                    </div>

                    {/* Description */}
                    <div>
                        <label className="text-sm font-medium">Description</label>
                        <Input
                            value={description ?? ""}
                            onChange={(e) => setDescription(e.target.value)}
                            maxLength={50}
                        />
                    </div>

                    {/* ID (Disabled) */}
                    <div>
                        <label className="text-sm font-medium">Resource Id *</label>
                        <Input value={initialData?.id ?? ""} disabled />
                    </div>

                    {/* TYPE */}
                    <div>
                        <label className="text-sm font-medium">Resource Type *</label>
                        <ComboBox
                            options={typeOptions}
                            value={type}
                            onChange={setType}
                            placeholder="Select Resource Type"
                        />
                    </div>

                    {/* LOCATION */}
                    <div>
                        <label className="text-sm font-medium">Location *</label>
                        <ComboBox
                            options={locationOptions}
                            value={location}
                            onChange={setLocation}
                            placeholder="Select Location"
                        />
                    </div>
                </div>

                {/* FOOTER */}
                <div className="flex justify-end gap-3 px-6 py-4 border-t">
                    <Button variant="outline" onClick={onClose} className="cursor-pointer">
                        Cancel
                    </Button>

                    <Button disabled={loading || !name.trim()} onClick={handleSubmit} className="cursor-pointer">
                        {loading ? "Updating..." : "Update"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
