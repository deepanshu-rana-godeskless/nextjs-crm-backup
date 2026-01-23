"use client";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { formatToISTDateShort } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";

interface ViewEulaDialogProps {
    open: boolean;
    onClose: () => void;
    data: any; // The EULA row data
}

export function ViewEulaDialog({ open, onClose, data }: ViewEulaDialogProps) {
    if (!data) return null;

    // Prioritize the published content over draft content
    const htmlContent = data.user_agreement_data || data.draft_data || "";
    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="w-[80vw] max-w-[80vw] sm:w-[70vw] sm:max-w-[70vw] max-h-[90vh] overflow-hidden [&>button]:hidden">
                <DialogHeader>
                    <DialogTitle className="text-base sm:text-lg font-semibold">
                        End User License Agreement
                    </DialogTitle>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="absolute right-4 top-4"
                        onClick={onClose}
                    // disabled={loading}
                    >
                        ✕
                    </Button>
                </DialogHeader>

                <div className="space-y-6 py-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <p className="text-sm font-semibold text-muted-foreground">Version</p>
                            <p className="text-base">{data.version || "N/A"}</p>
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-muted-foreground">Status</p>
                            <p className={`text-base font-medium ${data.is_live ? 'text-green-600' : data.live_date === null ? 'text-amber-600' : 'text-red-600'}`}>
                                {data.live_date === null ? "Draft" : data.is_live === true ? "Live" : "Expired"}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-muted-foreground">Created At</p>
                            <p className="text-base">{formatToISTDateShort(data.created_datetime)}</p>
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-muted-foreground">Live Date</p>
                            <p className="text-base">
                                {data.live_date ? formatToISTDateShort(data.live_date) : "Not published"}
                            </p>
                        </div>
                    </div>

                    <div className="border-t pt-4">
                        <p className="text-sm font-semibold text-muted-foreground mb-2">Agreement Content</p>
                        <ScrollArea className="h-[300px] w-full rounded-md border p-4 bg-muted/30">
                            <div
                                className="preview-content text-sm leading-relaxed"
                                dangerouslySetInnerHTML={{ __html: htmlContent }}
                            />

                            {!htmlContent && (
                                <p className="text-muted-foreground italic text-sm">No content available.</p>
                            )}
                        </ScrollArea>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}