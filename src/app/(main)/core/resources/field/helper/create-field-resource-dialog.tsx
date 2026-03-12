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

interface Props {
    open: boolean;
    onClose: () => void;
    loading?: boolean;

    mobileResource: any[];
    agents: any[];

    onCreate: (data: {
        field_agent_id?: number | null;
        invresource_id?: number | null;
    }) => void;
}

export function CreateFieldResourceDialog({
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

    // Build ComboBox options
    const fieldAgentOptions: ComboBoxOption[] =
        agents?.map((a) => ({
            value: String(a.user_id),
            label: a.user__full_name,
        })) ?? [];

    const mobileResourceOptions: ComboBoxOption[] =
        mobileResource?.map((r) => ({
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
            setAgentError("Field Agent is required");
            valid = false;
        }

        if (!resource) {
            setResourceError("Resource is required");
            valid = false;
        }

        if (!valid) return;

        onCreate({
            field_agent_id: agent ? parseInt(agent) : null,
            invresource_id: Number(resource),
        });
    };

    const handleReset = () => {
        setAgent(null);
        setResource(null);
        setAgentError(null);
        setResourceError(null);
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-3xl p-0 overflow-hidden [&>button]:hidden">
                <DialogHeader className="flex items justify-between px-4 py-4 sm:px-6 sm:py-5 border-b bg-gradient-to-t from-primary/5">

                    {/* Title + Description */}
                    <div className="space-y-1">
                        <DialogTitle className="text-base sm:text-lg font-semibold">
                            Add Field Resources
                        </DialogTitle>

                        <DialogDescription className="text-sm text-muted-foreground leading-relaxed">
                            Add a field resource details below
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
                    {/* Field Agent */}
                    <div>
                        <Label className="text-sm font-medium mb-2">
                            Field Agent <span className="text-red-500">*</span>
                        </Label>
                        <ComboBox
                            options={fieldAgentOptions}
                            value={agent}
                            onChange={(val) => {
                                setAgent(val);
                                setAgentError(null);
                            }}
                            placeholder="Select Field Agent"
                        />
                        {agentError && (
                            <p className="text-sm text-red-500 mt-1">{agentError}</p>
                        )}
                    </div>

                    {/* Resource */}
                    <div>
                        <Label className="text-sm font-medium mb-2">
                            Resource <span className="text-red-500">*</span>
                        </Label>
                        <ComboBox
                            options={mobileResourceOptions}
                            value={resource}
                            onChange={(val) => {
                                setResource(val);
                                setResourceError(null);
                            }}
                            placeholder="Select Resource"
                        />
                        {resourceError && (
                            <p className="text-sm text-red-500 mt-1">{resourceError}</p>
                        )}
                    </div>
                </div>

                <div className="flex justify-end gap-3 px-6 py-4 border-t">
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>

                    <Button onClick={handleSubmit} disabled={loading}>
                        {loading ? "Creating..." : "Create"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
