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
import { useEffect, useState } from "react";

interface Props {
    open: boolean;
    onClose: () => void;
    loading?: boolean;
    initialData?: {
        name?: string;
        description?: string | null;
        cost?: string;
    };
    onUpdate: (data: { name: string; description: string | null; cost: string }) => void;
}

export function UpdateServiceTaskDialog({
    open,
    onClose,
    loading,
    initialData,
    onUpdate,
}: Props) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState<string | null>("");
    const [cost, setCost] = useState<string>("");
    const NAME_LIMIT = 100;
    const DESCRIPTION_LIMIT = 1000;
    const MIN_COST = 0;
    const MAX_COST = 999999; // 1,000,000
    const handleCostChange = (value: string) => {
        if (value === "") {
            setCost("");
            return;
        }

        const num = Number(value);
        if (num < MIN_COST || num > MAX_COST) return;

        setCost(value);
    };
    useEffect(() => {
        if (open) {
            setName(initialData?.name ?? "");
            setDescription(initialData?.description ?? "");
            setCost(initialData?.cost ?? "")
        }
    }, [open, initialData]);

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-3xl p-0 overflow-hidden [&>button]:hidden">
                {/* HEADER */}
                <DialogHeader className="flex items justify-between px-4 py-3 sm:px-6 sm:py-4 border-b from-primary/5 bg-gradient-to-t">
                    <DialogTitle className="text">
                        <div className="flex items-center gap-3 ">
                            <span className="text-base sm:text-lg font-semibold">
                                Update Service Task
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

                <div className="space-y-4 p-6">
                    <div>
                        <label className="text-sm font-medium">
                            Name <span className="text-red-500">*</span>
                        </label>
                        <Input
                            value={name}
                            required
                            maxLength={NAME_LIMIT}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter catalog name"
                        />
                    </div>

                    <div>
                        <label className="text-sm font-medium">
                            Cost <span className="text-red-500">*</span>
                        </label>
                        <Input
                            value={cost ?? ""}
                            type="number"
                            required
                            min={0}
                            max={MAX_COST}
                            onKeyDown={(e) => {
                                if (["-", "e", "+"].includes(e.key)) {
                                    e.preventDefault();
                                }
                            }}
                            onChange={(e) => {
                                const value = e.target.value;

                                if (Number(value) >= 0) {
                                    handleCostChange(value);
                                }
                            }}
                            placeholder="Enter catalog cost"
                        />
                    </div>

                    <div>
                        <label className="text-sm font-medium">
                            Description <span className="text-red-500">*</span>
                        </label>
                        <Textarea
                            value={description ?? ""}
                            required
                            maxLength={DESCRIPTION_LIMIT}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Enter description"
                        />
                    </div>
                </div>


                <div className="flex justify-end gap-2 px-6 py-4 border-t">
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button
                        disabled={loading || !name.trim()}
                        onClick={() =>
                            onUpdate({
                                name,
                                description: description || null,
                                cost,
                            })
                        }
                    >
                        {loading ? "Updating..." : "Update"}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
