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
import { Edit } from "lucide-react";
import { Label } from "@/components/ui/label";

interface Props {
    open: boolean;
    onClose: () => void;
    loading?: boolean;

    mobileResource: any[];
    agents: any[]; // API list
    initialData?: {
        agent?: string | number | null;
        resource?: string | number | null;
        agent_name?: string | null;
        resource_name?: string | null;
        id?: string | number | null;
    };

    onUpdate: (data: {

        field_agent_id?: number | null;
        invresource_id?: number | null;
        id?: string | number | null;
    }) => void;
}

export function UpdateFieldResourceDialog({
    open,
    onClose,
    loading,
    initialData,
    mobileResource,
    agents,
    onUpdate,
}: Props) {
    const [isEditing, setIsEditing] = useState(false);

    const [resource, setResource] = useState<string | null>(null);
    const [agent, setAgent] = useState<string | null>(null);
    const [typeError, setTypeError] = useState<string | null>(null);
    const [typeAgentError, setTypeAgentError] = useState<string | null>(null);
    const fieldAgentOptions: ComboBoxOption[] = [
        // ensure selected value exists
        ...(initialData?.agent && agents.every(a => String(a.id) !== String(initialData.agent))
            ? [{
                value: String(initialData.agent),
                label: initialData?.agent_name ?? "Current Agent"
            }]
            : []),

        // normal list
        ...agents.map((agent) => ({
            value: String(agent.id),
            label: agent.full_name,
        }))
    ];



    const mobileResourceOptions: ComboBoxOption[] = [
        ...(initialData?.resource && mobileResource.every(r => String(r.id) !== String(initialData.resource))
            ? [{
                value: String(initialData.resource),
                label: initialData?.resource_name ?? "Current Resource"
            }]
            : []),

        ...mobileResource.map((r) => ({
            value: String(r.id),
            label: r.name,
        }))
    ];
    // Prefill data when dialog opens
    useEffect(() => {
        if (!open) return;

        // wait until dropdown data is available
        if (fieldAgentOptions.length === 0 || mobileResourceOptions.length === 0) {
            return;
        }

        // now safely set values (ComboBox can resolve labels)
        setAgent(initialData?.agent ? String(initialData.agent) : null);
        setResource(initialData?.resource ? String(initialData.resource) : null);
        setIsEditing(false); // always start locked
        setTypeError(null);
        setTypeAgentError(null);
    }, [open, initialData, fieldAgentOptions.length, mobileResourceOptions.length]);





    const handleSubmit = () => {
        let valid = true;

        if (!agent) {
            setTypeAgentError("Field Agent is required");
            valid = false;
        }

        if (!resource) {
            setTypeError("Resource is required");
            valid = false;
        }

        if (!valid) return;
        onUpdate({
            id: initialData?.id,
            invresource_id: resource ? parseInt(resource) : null,
            field_agent_id: agent ? parseInt(agent) : null,
        });
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(isOpen) => {
                if (!isOpen) {
                    setTypeError(null);
                    setTypeAgentError(null);
                }
                onClose();
            }}
        >

            <DialogContent className="max-w-3xl p-0 overflow-hidden [&>button]:hidden">
                {/* HEADER */}
                <DialogHeader className="flex items justify-between px-4 py-4 sm:px-6 sm:py-5 border-b bg-gradient-to-t from-primary/5">

                    {/* Title + Description */}
                    <div className="space-y-1">
                        <DialogTitle className="text-base sm:text-lg font-semibold">
                            Update Field Resources
                        </DialogTitle>

                        <DialogDescription className="text-sm text-muted-foreground leading-relaxed">
                            Update the field resources details below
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
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-6 py-1">


                    {/* TYPE */}
                    <div>
                        <Label className="text-sm font-medium">Field Agent <span className="text-red-500">*</span></Label>
                        <ComboBox
                            options={fieldAgentOptions}
                            value={agent}
                            onChange={(val) => {
                                setAgent(val);
                                if (val) setTypeAgentError(null);
                            }}
                            placeholder="Select Field Agent"
                            disabled
                        />

                        {typeAgentError && (
                            <p className="text-sm text-red-500 mt-1">{typeAgentError}</p>
                        )}


                    </div>
                    <div>
                        <Label className="text-sm font-medium">
                            Resource <span className="text-red-500">*</span>
                        </Label>

                        <div className="flex items-start gap-2">
                            {/* ComboBox takes full width */}
                            <div className="flex-1">
                                <ComboBox
                                    options={mobileResourceOptions}
                                    value={resource}
                                    onChange={(val) => {
                                        setResource(val);
                                        if (val) setTypeError(null);
                                    }}
                                    placeholder="Select Resource"
                                    disabled={!isEditing}
                                />

                                {typeError && (
                                    <p className="text-sm text-red-500 mt-1">{typeError}</p>
                                )}
                            </div>

                            {/* Edit Button aligned properly */}
                            {!isEditing && (
                                <button
                                    type="button"
                                    onClick={() => setIsEditing(true)}
                                    className="h-10 px-3 border rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition"
                                >
                                    <Edit className="h-4 w-4 text-muted text-primary" />
                                </button>
                            )}
                        </div>
                    </div>

                </div>

                {/* FOOTER */}
                <div className="flex justify-end gap-3 px-6 py-4 border-t">
                    <Button variant="outline" onClick={onClose} className="cursor-pointer">
                        Cancel
                    </Button>

                    <Button disabled={!isEditing} onClick={handleSubmit} className="cursor-pointer">
                        {loading ? "Updating..." : "Update"}
                    </Button>

                </div>
            </DialogContent>
        </Dialog>
    );
}
