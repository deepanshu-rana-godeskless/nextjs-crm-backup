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
import { useEffect, useRef, useState } from "react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface Props {
    open: boolean;
    onClose: () => void;
    loading?: boolean;

    resourceTypes: any[];
    locations: any[];
    invThirdParty: boolean;
    isWarehouseManager: boolean;
    onCreate: (data: {
        name?: string;
        resource_id?: string;
        description?: string | null;
        invresource_type?: number;
        location_id?: number;

    }) => void;
}

export function CreateResourceDialog({
    open,
    onClose,
    loading,
    resourceTypes,
    locations,
    onCreate,
    invThirdParty,
    isWarehouseManager,
}: Props) {
    const [name, setName] = useState("");
    const [resourceId, setResourceId] = useState("");
    const [description, setDescription] = useState<string | null>("");

    const [type, setType] = useState<string | null>(null);
    const [location, setLocation] = useState<string | null>(null);
    const PREFIX = "GD_vehicle_";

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
            setName(!invThirdParty || isWarehouseManager ? PREFIX : "");
            setResourceId("");
            setDescription("");
            setType(null);
            setLocation(null);
        }
    }, [open]);

    const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!invThirdParty || isWarehouseManager) {
            const val = e.target.value;
            if (!val.startsWith(PREFIX)) {
                setName(PREFIX);
            } else {
                setName(val);
            }
        } else {
            setName(e.target.value);
        }
    };
    const isValid = (!invThirdParty || isWarehouseManager)
        ? (
            name.startsWith(PREFIX) &&
            name.length > PREFIX.length // must contain extra data
        )
        : (
            name.trim() &&
            resourceId.trim() &&
            type &&
            location
        );
    const handleSubmit = () => {
        if (!isValid) return;

        // const finalName = invThirdParty ? PREFIX + nameSuffix : nameSuffix;

        (!invThirdParty || isWarehouseManager) ?
            onCreate({
                name: name,
                description: description || null,
            }) :
            onCreate({
                name: name,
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
                        <Label className={`text-sm font-medium ${(!invThirdParty || isWarehouseManager) ? "mb-2" : ""}`}>
                            Resource Name <span className="text-red-500">*</span>
                        </Label>

                        <div className="flex" >
                            {/* Static Prefix Badge */}
                            {/* {!invThirdParty && (
                                <span className="inline-flex items-center px-3 text-sm border border-r-0 rounded-l-md bg-muted text-muted-foreground border-input">
                                    GD_Vehicle_
                                </span>
                            )} */}

                            {/* Editable Input */}
                            <Input
                                value={name}
                                onChange={handleNameChange}
                                onKeyDown={(e) => {
                                    if (!invThirdParty || isWarehouseManager) {
                                        const input = e.currentTarget;
                                        // Prevent cursor from going before prefix
                                        if (
                                            (e.key === "Backspace" || e.key === "Delete" || e.key === "ArrowLeft") &&
                                            input.selectionStart !== null &&
                                            input.selectionStart <= PREFIX.length &&
                                            input.selectionEnd === input.selectionStart
                                        ) {
                                            e.preventDefault();
                                        }
                                    }
                                }}
                                onSelect={(e) => {
                                    if (!invThirdParty || isWarehouseManager) {
                                        const input = e.currentTarget;
                                        if (input.selectionStart !== null && input.selectionStart < PREFIX.length) {
                                            input.setSelectionRange(PREFIX.length, input.selectionEnd ?? PREFIX.length);
                                        }
                                    }
                                }}
                                onClick={(e) => {
                                    if (!invThirdParty || isWarehouseManager) {
                                        const input = e.currentTarget;
                                        if (input.selectionStart !== null && input.selectionStart < PREFIX.length) {
                                            input.setSelectionRange(PREFIX.length, PREFIX.length);
                                        }
                                    }
                                }}
                                maxLength={(!invThirdParty || isWarehouseManager) ? PREFIX.length + 50 : 50}
                                placeholder="Enter Resource Name"
                            />
                        </div>

                    </div>


                    {/* Resource ID */}
                    {(invThirdParty || isWarehouseManager) &&
                        <div>
                            <Label className="text-sm font-medium">Resource Id  <span className="text-red-500">*</span></Label>
                            <Input
                                value={resourceId}
                                onChange={(e) => setResourceId(e.target.value)}
                                maxLength={50}
                                placeholder="Enter Resource Id"
                            />
                        </div>}
                    {/* TYPE */}
                    {(invThirdParty || isWarehouseManager) &&
                        <div>
                            <Label className="text-sm font-medium">Resource Type  <span className="text-red-500">*</span></Label>
                            <ComboBox
                                options={typeOptions}
                                value={type}
                                onChange={setType}
                                placeholder="Select Resource Type"
                            />
                        </div>}

                    {/* LOCATION */}
                    {(invThirdParty || isWarehouseManager) && <div>
                        <Label className="text-sm font-medium">Location  <span className="text-red-500">*</span></Label>
                        <ComboBox
                            options={locationOptions}
                            value={location}
                            onChange={setLocation}
                            placeholder="Select Location"
                        />
                    </div>}
                    {/* Description */}
                    <div className="md:col-span-2">
                        <label className="text-sm font-medium">Description</label>
                        <Textarea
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
