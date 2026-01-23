"use client";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";

interface Props {
    open: boolean;
    onClose: () => void;
    onSave: (data: { name: string }) => Promise<boolean>;
    loading?: boolean;
}

export function AddSuggetionDialog({
    open,
    onClose,
    onSave,
    loading,
}: Props) {
    const [name, setName] = useState("");
    const NAME_LIMIT = 100;

    const resetForm = () => {
        setName("");
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-3xl p-0 overflow-hidden [&>button]:hidden">
                {/* HEADER */}
                <DialogHeader className="flex items justify-between  sm:px-6 sm:py-4 border-b from-primary/5 bg-gradient-to-t">
                    <DialogTitle className="text">
                        <span className="text-base sm:text-lg font-semibold">
                            Add Quick Response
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
                <div className="p-4 space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Response Text <span className="text-red-500">*</span>
                        </label>
                        <Input
                            className="mt-2"
                            required
                            maxLength={NAME_LIMIT}
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter Suggetion"
                        />
                    </div>

                </div>

                {/* FOOTER */}
                <div className="flex justify-end gap-2 px-6 py-4">
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>

                    <Button
                        disabled={loading || !name.trim()}
                        onClick={async () => {
                            const success = await onSave({
                                name,
                            });

                            if (success) {
                                resetForm();
                            }
                        }}
                    >
                        {loading ? "Saving..." : "Save"}
                    </Button>
                    <Button variant="secondary" onClick={resetForm}>
                        Reset
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
