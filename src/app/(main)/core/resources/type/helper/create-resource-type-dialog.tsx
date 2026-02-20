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
    onCreate: (data: {
        name: string;
        resource_type: string;
        description: string | null;

    }) => void;
}

export function CreateResourceTypeDialog({
    open,
    onClose,
    loading,
    resourceTypes,

    onCreate,
}: Props) {
    const [name, setName] = useState("");
    const [resourceId, setResourceId] = useState("");
    const [description, setDescription] = useState<string | null>("");

    const [type, setType] = useState<string | null>(null);
    const [location, setLocation] = useState<string | null>(null);
    const [typeError, setTypeError] = useState<string | null>(null);
    // Convert API → ComboBox options
    const typeOptions: ComboBoxOption[] =
        resourceTypes?.map((t) => ({
            value: String(t.id),
            label: t.name,
        })) ?? [];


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
        console.log("Submitting form with data:");
        console.log("Submitting form with data:111", { name, resourceId, description, type, location });
        setTypeError(null);

        // validation
        if (!type) {
            setTypeError("Resource Type is required");
            return;
        }
        onCreate({
            name,
            resource_type: type,
            description: description || null,
        });
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-3xl p-0 overflow-hidden [&>button]:hidden">
                {/* HEADER */}
                <DialogHeader className="flex items justify-between px-4 py-3 sm:px-6 sm:py-4 border-b from-primary/5 bg-gradient-to-t">
                    <DialogTitle>
                        <span className="text-base sm:text-lg font-semibold">
                            Create New Resource Type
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
                        <label className="text-sm font-medium">Resource Name <span className="text-red-500">*</span></label>
                        <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={50} />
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

                    {/* TYPE */}
                    <div>
                        <label className="text-sm font-medium">Resource Type <span className="text-red-500">*</span></label>
                        <ComboBox
                            options={resourceTypes}
                            value={type}
                            onChange={(val) => {
                                setType(val);
                                if (val) setTypeError(null); // clear error when selected
                            }}
                            placeholder="Select Resource Type"

                        />
                        {typeError && (
                            <p className="text-sm text-red-500 mt-1">{typeError}</p>
                        )}
                    </div>

                </div>

                {/* FOOTER */}
                <div className="flex justify-end gap-3 px-6 py-4 border-t">
                    <Button variant="outline" onClick={onClose} className="cursor-pointer">
                        Cancel
                    </Button>

                    <Button disabled={loading || !name.trim()} onClick={handleSubmit} className="cursor-pointer">
                        {loading ? "Creating..." : "Create"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
