"use client";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { ComboBox, ComboBoxOption } from "@/components/ui/combobox";
import { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";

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
            <DialogContent className="max-w-3xl p-0 overflow-hidden">
                {/* HEADER */}
                <DialogHeader className="flex items justify-between px-4 py-4 sm:px-6 sm:py-5 border-b bg-gradient-to-t from-primary/5">

                    {/* Title + Description */}
                    <div className="space-y-1">
                        <DialogTitle className="text-base sm:text-lg font-semibold">
                            Add New Resources
                        </DialogTitle>

                        <DialogDescription className="text-sm text-muted-foreground leading-relaxed">
                            Add a new resources by providing details below
                        </DialogDescription>
                    </div>

                    {/* Close Button */}
                </DialogHeader>

                {/* BODY */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-6 py-1">
                    {/* Name */}
                    <div>
                        <Label className="text-sm font-medium">Resource Name  <span className="text-red-500">*</span></Label>
                        <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={50} placeholder="Enter Resource Name" />
                    </div>




                    {/* Resource ID */}
                    <div>
                        <Label className="text-sm font-medium">Resource Id  <span className="text-red-500">*</span></Label>
                        <Input
                            value={resourceId}
                            onChange={(e) => setResourceId(e.target.value)}
                            maxLength={50}
                            placeholder="Enter Resource Id"
                        />
                    </div>
                    {/* TYPE */}
                    <div>
                        <Label className="text-sm font-medium">Resource Type  <span className="text-red-500">*</span></Label>
                        <ComboBox
                            options={typeOptions}
                            value={type}
                            onChange={setType}
                            placeholder="Select Resource Type"
                        />
                    </div>

                    {/* LOCATION */}
                    <div>
                        <Label className="text-sm font-medium">Location  <span className="text-red-500">*</span></Label>
                        <ComboBox
                            options={locationOptions}
                            value={location}
                            onChange={setLocation}
                            placeholder="Select Location"
                        />
                    </div>
                    {/* Description */}
                    <div className="md:col-span-2">
                        <label className="text-sm font-medium">Description</label>
                        <Input
                            value={description ?? ""}
                            onChange={(e) => setDescription(e.target.value)}
                            maxLength={50}
                            placeholder="Enter Resource Description"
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
