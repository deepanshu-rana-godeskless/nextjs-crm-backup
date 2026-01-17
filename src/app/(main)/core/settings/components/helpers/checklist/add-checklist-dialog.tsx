"use client";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Info } from "lucide-react";

interface Props {
    token: string;
    open: boolean;
    onClose: () => void;
    initialData?: {
        name?: string;
        tags?: string | null;
        cost?: string;
        form_link?: string;
        id?: string;
    };
    createChecklist: () => void;
    loading?: boolean;
    url:string;
}

export function AddChecklistDialog({
    token,
    open,
    onClose,
    createChecklist,
    loading,
    initialData,url,
}: Props) {
    const [name, setName] = useState("");
    const [tags, setTags] = useState("");
    const [cost, setCost] = useState<string>("");
    const [form_link, setFormLink] = useState<string>("");
    const [id, setId] = useState<string>("");
    const NAME_LIMIT = 100;
    const MIN_COST = 0;
    const MAX_COST = 999999; // 1,000,000

    const resetForm = () => {
        setName("");
        setTags("");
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

    useEffect(() => {
        if (open) {
            setName(initialData?.name ?? "");
            setTags(initialData?.tags ?? "");
            setCost(initialData?.cost ?? "")
            setFormLink(initialData?.form_link ?? "")
            setId(initialData?.id ?? "")
        }
    }, [open, initialData]);
    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="max-w-2xl p-0 overflow-hidden [&>button]:hidden">
                {/* HEADER */}
                <DialogHeader className="flex items justify-between px-4 py-3 sm:px-6 sm:py-4 border-b from-primary/5 bg-gradient-to-t">
                    <DialogTitle className="text">
                        <div className="flex items-center gap-3 ">
                            <span className="text-base sm:text-lg font-semibold">
                                Add New Checklist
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
                <div className="space-y-1 px-6">
                    <div className="justify-start flex items-center gap-2 ">
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Info className="text-blue-500 cursor-pointer" size={20} />

                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Please design new checklist from here</p>
                            </TooltipContent>
                        </Tooltip>
                        <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 underline italic hover:text-blue-800 whitespace-nowrap"
                        >
                            <Button
                                onClick={() =>
                                    createChecklist()
                                }
                            >
                                Design form
                            </Button>
                        </a>
                    </div>
                    <div>
                        <label className="text-sm font-medium">
                            Name <span className="text-red-500">*</span>
                        </label>
                        <Input
                            value={name}
                            required
                            disabled
                            maxLength={NAME_LIMIT}
                            onChange={(e) => setName(e.target.value)}
                            placeholder=""
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Tags <span className="text-red-500">*</span>
                        </label>
                        <Input
                            value={cost}
                            required
                            disabled
                            onChange={(e) => handleCostChange(e.target.value)}
                            type="number"
                            placeholder="Add Tags"
                        />
                    </div>

                    <div>
                        <label className="text-sm font-medium">
                            Link <span className="text-red-500">*</span>
                        </label>
                        <Input
                            value={cost}
                            required
                            disabled
                            onChange={(e) => handleCostChange(e.target.value)}
                            type="number"
                            placeholder=""
                        />
                    </div>
                </div>

                {/* FOOTER */}
                <div className="flex justify-end gap-3 px-6 py-4 border-t">
                    <Button variant="outline" onClick={handleCancel}>
                        Cancel
                    </Button>
                    <Button
                        disabled={loading || !name.trim()}
                        onClick={async () => {
                     }}
                    >
                        Save
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
