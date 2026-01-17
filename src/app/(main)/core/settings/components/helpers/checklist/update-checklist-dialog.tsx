"use client";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Info, X } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface Props {
    open: boolean;
    onClose: () => void;
    loading?: boolean;
    initialData?: {
        name?: string;
        tags?: string | null;
        cost?: string;
        form_link?: string;
        id?: string;
    };
    onUpdate: (data: { name: string; tags: string | null; cost: string, form_link: string, id: string }) => void;
    url: string,
}

export function UpdateChecklistDialog({
    open,
    onClose,
    loading,
    initialData,
    onUpdate,
    url,
}: Props) {
    const [name, setName] = useState("");
    const [tags, setTags] = useState<string | null>("");
    const [cost, setCost] = useState<string>("");
    const [id, setId] = useState<string>("");
    const [form_link, setLink] = useState<string>("");
    const NAME_LIMIT = 100;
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
            setTags(initialData?.tags ?? "");
            setCost(initialData?.cost ?? "")
            setLink(initialData?.form_link ?? "")
            setId(initialData?.id ?? "")
        }
    }, [open, initialData]);

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-3xl p-0 overflow-hidden [&>button]:hidden">
                <DialogHeader className="flex items justify-between px-4 py-3 sm:px-6 sm:py-4 border-b from-primary/5 bg-gradient-to-t">
                    <DialogTitle className="text">
                        <div className="flex items-center gap-3 ">
                            <span className="text-base sm:text-lg font-semibold">
                                Update Checklist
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

                <div className="space-y-1 px-6">
                    <div className="justify-start flex items-center gap-2 ">
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Info className="text-blue-500 cursor-pointer" size={20} />

                            </TooltipTrigger>
                            <TooltipContent>
                                <p>Please update checklist from here</p>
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
                                    onUpdate({
                                        name,
                                        tags: tags || null,
                                        cost,
                                        form_link,
                                        id
                                    })
                                }
                            >
                                Update form
                            </Button>
                        </a>
                    </div>
                    <div>
                        <label className="text-sm font-medium">
                            Name
                        </label>
                        <Input
                            value={name}
                            disabled
                            maxLength={NAME_LIMIT}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter catalog name"
                        />
                    </div>
                    <div>
                        <label className="text-sm font-medium">
                            Tags
                        </label>

                        <Badge
                            key={tags}
                            variant="secondary"
                            className="flex items-center gap-1 px-2 py-1 text-sm"
                        >
                            {tags}
                            <button
                                className="ml-1 rounded hover:bg-muted p-0.5"
                            >
                                <X size={14} />
                            </button>
                        </Badge>
                    </div>
                </div>


                <div className="flex justify-end gap-2 px-6 py-4 border-t">
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button
                        disabled
                        onClick={() =>
                            onUpdate({
                                name,
                                tags: tags || null,
                                cost,
                                form_link,
                                id
                            })
                        }
                    >
                        Save
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
