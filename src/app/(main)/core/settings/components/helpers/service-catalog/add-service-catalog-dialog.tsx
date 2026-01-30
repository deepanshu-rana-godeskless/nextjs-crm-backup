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
import { X } from "lucide-react";

interface Props {
    open: boolean;
    onClose: () => void;
    onSave: (data: { name: string; description: string | null }) => Promise<boolean>;
    loading?: boolean;
}

export function AddServiceCatalogDialog({
    open,
    onClose,
    onSave,
    loading,
}: Props) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");

    const resetForm = () => {
        setName("");
        setDescription("");
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl p-0 overflow-hidden [&>button]:hidden">
                {/* HEADER */}
                <DialogHeader className="flex items justify-between px-4 py-3 sm:px-6 sm:py-4 border-b from-primary/5 bg-gradient-to-t">
                    <DialogTitle className="text">
                        <div className="flex items-center gap-3 ">
                            <span className="text-base sm:text-lg font-semibold">
                                Add New Service Catalog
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
                <div className="p-6 space-y-6">
                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Name <span className="text-red-500">*</span>
                        </label>
                        <Input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter service catalog name"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Description
                        </label>
                        <Textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Enter description"
                        />
                    </div>
                </div>

                {/* FOOTER */}
                <div className="flex justify-end gap-3 px-6 py-4 border-t">
                    <Button variant="outline" onClick={onClose}>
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
