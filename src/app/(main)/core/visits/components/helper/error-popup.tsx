"use client"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

export default function ErrorPopUp({
    open,
    onClose,
    diffTimeFlag,
    message,
}: {
    open: boolean;
    onClose: () => void;
    diffTimeFlag: boolean;
    message: string | null;
}) {
    return (
        <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="text-center">Warning!</DialogTitle>
                </DialogHeader>
                <p className="text-center mt-4 text-slate-600">
                    {diffTimeFlag
                        ? `${message}`
                        : "Only Recurring visits can be updated collectively."}
                </p>
            </DialogContent>
        </Dialog>
    );
}
