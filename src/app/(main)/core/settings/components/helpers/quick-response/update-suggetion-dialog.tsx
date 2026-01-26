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

interface Props {
    open: boolean;
    onClose: () => void;
    loading?: boolean;
    initialData?: {
        name?: string;
    };
    onUpdate: (data: { name: string; }) => void;
}

export function UpdateSuggetionDialog
    ({
        open,
        onClose,
        loading,
        initialData,
        onUpdate,
    }: Props) {
    const [name, setName] = useState("");
    const NAME_LIMIT = 100;
    useEffect(() => {
        if (open) {
            setName(initialData?.name ?? "");
        }
    }, [open, initialData]);

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-3xl p-0 overflow-hidden [&>button]:hidden">
                {/* HEADER */}
                <DialogHeader className="flex items justify-between  sm:px-6 sm:py-4 border-b from-primary/5 bg-gradient-to-t">
                    <DialogTitle className="text">
                            <span className="text-base sm:text-lg font-semibold">
                                Update Quick Response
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

                <div className="space-y-4 p-4 ">
                    <div>
                        <label className="text-sm font-medium ">
                            Response Text <span className="text-red-500">*</span>
                        </label>
                        <Input
                            className="mt-2"
                            value={name}
                            required
                            maxLength={NAME_LIMIT}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter catalog name"
                        />
                    </div>
                </div>


                <div className="flex justify-end gap-2 px-6 py-4">
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>

                    <Button
                        disabled={loading || !name.trim()}
                        onClick={() =>
                            onUpdate({
                                name
                            })
                        }
                    >
                        {loading ? "Updating..." : "Update"}
                    </Button>
                    <Button
                        variant="outline"
                        onClick={() =>
                            setName("")
                        }
                    >
                        Clear
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
