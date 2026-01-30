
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
import { cn } from "@/lib/utils";

interface Props {
    open: boolean;
    onClose: () => void;
    loading?: boolean;
    initialData?: {
        name?: string;
        customMessage?: string;
    };
    onUpdate: (data: { name: string; customMessage: string; }) => void;
}

export function UpdateAutoResponseDialog
    ({
        open,
        onClose,
        loading,
        initialData,
        onUpdate,
    }: Props) {
    const [name, setName] = useState("");
    const [customMessage, setCustomMessage] = useState("");
    const NAME_LIMIT = 100;
    useEffect(() => {
        if (open) {
            setName(initialData?.name ?? "");
            setCustomMessage(initialData?.customMessage ?? "")
        }
    }, [open, initialData]);

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-3xl p-0 overflow-hidden [&>button]:hidden">
                {/* HEADER */}
                <DialogHeader className="flex items justify-between  sm:px-6 sm:py-4 border-b from-primary/5 bg-gradient-to-t">
                    <DialogTitle className="text">
                        <span className="text-base sm:text-lg font-semibold">
                            Customize the Message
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
                    <div
                        className={cn(
                            `
                        flex items-start gap-3
                        rounded-xl
                        border
                        px-5 py-4
                        text-sm
                        leading-relaxed
                
                        /* LIGHT MODE */
                        bg-amber-50
                        border-amber-200
                        text-amber-900
                
                        /* DARK MODE */
                        dark:bg-amber-950/40
                        dark:border-amber-800
                        dark:text-amber-200
                        `,
                        )}
                    >

                        <p className="leading-relaxed">
                            In the message, we use ('/n'new line character) to force the cursor/text to change its position to the beginning of the next line. Please use it carefully while placing it inside messages.
                        </p>
                    </div>
                    <div>
                        <label className="text-sm font-medium ">
                            Default Message
                        </label>
                        <Input
                            className="mt-2"
                            value={name}
                            disabled
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter default message"
                        />
                    </div>

                    <div>
                        <label className="text-sm font-medium ">
                            Customized Message <span className="text-red-500">*</span>
                        </label>
                        <Input
                            className="mt-2"
                            value={customMessage}
                            required
                            onChange={(e) => setCustomMessage(e.target.value)}
                            placeholder="Enter custom message"
                        />
                    </div>
                </div>


                <div className="flex justify-end gap-2 px-6 py-4">
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>

                    <Button
                        disabled={loading || !customMessage.trim()}
                        onClick={() =>
                            onUpdate({
                                name,
                                customMessage,
                            })
                        }
                    >
                        {loading ? "Updating..." : "Update"}
                    </Button>
                    <Button
                        variant="outline"
                        onClick={() =>
                            setCustomMessage("")
                        }
                    >
                        Clear
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
