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

    resourceTypes: any[];
    locations: any[];

    onCreate: (data: {
        name: string;
        resource_id: string;
        description: string | null;
        invresource_type: number;
        location_id: number;
    }) => void;
}

export function CreateResourceDialog({
    open,
    onClose,
    loading,
    resourceTypes,
    locations,
    onCreate,
}: Props) {
    const [name, setName] = useState("");
    const [resourceId, setResourceId] = useState("");
    const [description, setDescription] = useState<string | null>("");

    const [type, setType] = useState<string | null>(null);
    const [location, setLocation] = useState<string | null>(null);

    // Convert API → ComboBox options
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

    // Reset form when dialog opens
    useEffect(() => {
        if (open) {
            setName("");
            setResourceId("");
            setDescription("");
            setType(null);
            setLocation(null);
        }
    }, [open]);

    const isValid = name.trim() && resourceId.trim() && type && location;

    const handleSubmit = () => {
        if (!isValid) return;

        onCreate({
            name,
            resource_id: resourceId,
            description: description || null,
            invresource_type: Number(type),
            location_id: Number(location),
        });
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-3xl p-0 overflow-hidden [&>button]:hidden">
                {/* HEADER */}
                <DialogHeader className="flex items justify-between px-4 py-3 sm:px-6 sm:py-4 border-b from-primary/5 bg-gradient-to-t">
                    <DialogTitle>
                        <span className="text-base sm:text-lg font-semibold">
                            Create New Resource
                        </span>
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
                        <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={50}/>
                    </div>

                    {/* Description */}
                    <div className="md:col-span-2">
                        <label className="text-sm font-medium">Description</label>
                        <Input
                            value={description ?? ""}
                            onChange={(e) => setDescription(e.target.value)}
                             maxLength={50}
                        />
                    </div>


                    {/* Resource ID */}
                    <div>
                        <label className="text-sm font-medium">Resource Id *</label>
                        <Input
                            value={resourceId}
                            onChange={(e) => setResourceId(e.target.value)}
                             maxLength={50}
                        />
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

                    <Button disabled={!isValid || loading} onClick={handleSubmit} className="cursor-pointer">
                        {loading ? "Creating..." : "Create"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
