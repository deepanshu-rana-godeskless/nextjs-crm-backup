"use client";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";

interface Props {
    open: boolean;
    onClose: () => void;
    onSave: (data: { name: string; description: string | null, cost: string }) => Promise<boolean>;
    loading?: boolean;
}

export function AddServiceTaskDialog({
    open,
    onClose,
    onSave,
    loading,
}: Props) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [cost, setCost] = useState<string>("");
    const NAME_LIMIT = 100;
    const MIN_COST = 0;
    const MAX_COST = 999999; // 1,000,000
    const DESCRIPTION_LIMIT = 1000;

    const resetForm = () => {
        setName("");
        setDescription("");
        setCost("");
    };
    const handleClose = () => {
        onClose(); // ❌ no reset
    };

    const handleCancel = () => {
        resetForm(); // ✅ clear
        onClose();
    };

    const handleCostChange = (value: string) => {
        if (value === "") {
            setCost("");
            return;
        }

        const num = Number(value);
        if (num < MIN_COST || num > MAX_COST) return;

        setCost(value);
    };

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="max-w-2xl p-0 overflow-hidden [&>button]:hidden">
                {/* HEADER */}
                <DialogHeader className="flex items justify-between px-4 py-3 sm:px-6 sm:py-4 border-b from-primary/5 bg-gradient-to-t">
                    <DialogTitle className="text">
                        <div className="flex items-center gap-3 ">
                            <span className="text-base sm:text-lg font-semibold">
                                Add New Service Task
                            </span>
                        </div>
                    </DialogTitle>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="absolute right-4 top-4"
                        onClick={handleClose}
                    >
                        ✕
                    </Button>
                </DialogHeader>
                {/* BODY */}
                <div className="p-6 space-y-6">
                    <div>
                        <label className="text-sm font-medium">
                            Name <span className="text-red-500">*</span>
                        </label>
                        <Input
                            value={name}
                            required
                            maxLength={NAME_LIMIT}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter service task name"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Cost <span className="text-red-500">*</span>
                        </label>
                        <Input
                            value={cost}
                            required
                            min={0}
                            max={MAX_COST}
                            onKeyDown={(e) => {
                                if (["-", "e", "+"].includes(e.key)) {
                                    e.preventDefault();
                                }
                            }}
                            type="number"
                            onChange={(e) => {
                                const value = e.target.value;

                                if (Number(value) >= 0) {
                                    setCost(value);
                                }
                            }}
                            placeholder="Enter cost"
                        />
                    </div>

                    <div>
                        <label className="text-sm font-medium">
                            Description <span className="text-red-500">*</span>
                        </label>
                        <Textarea
                            value={description}
                            required
                            maxLength={DESCRIPTION_LIMIT}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Enter description"
                        />
                    </div>
                </div>

                {/* FOOTER */}
                <div className="flex justify-end gap-3 px-6 py-4 border-t">
                    <Button variant="outline" onClick={handleCancel}>
                        Cancel
                    </Button>
                    <Button variant="secondary" onClick={resetForm}>
                        Reset
                    </Button>
                    <Button
                        disabled={loading || !name.trim()}
                        onClick={async () => {
                            const success = await onSave({
                                name,
                                description: description || null,
                                cost,
                            });

                            // ✅ Reset ONLY on success
                            if (success) {
                                resetForm();
                            }
                        }}
                    >
                        {loading ? "Saving..." : "Save"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
