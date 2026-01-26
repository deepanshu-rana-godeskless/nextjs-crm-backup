"use client";

import * as React from "react";
import { toast } from "sonner";
import { Loader2, AlertTriangle } from "lucide-react";

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { deleteSkill } from "../../../services";
import type { Skill } from "../../../types/skills";

interface DeleteSkillDialogProps {
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    skill?: Skill;
    onSuccess?: () => void;
}

export function DeleteSkillDialog({
    open = false,
    onOpenChange,
    skill,
    onSuccess,
}: DeleteSkillDialogProps) {
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const [errorMessage, setErrorMessage] = React.useState<string>("");

    // Reset error message when dialog state changes
    React.useEffect(() => {
        if (!open) {
            setErrorMessage("");
        }
    }, [open]);

    const handleDelete = async () => {
        const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
        if (!token || !skill?.id) {
            toast.error("Missing required information");
            return;
        }

        try {
            setIsSubmitting(true);
            setErrorMessage("");

            const toastId = toast.loading("Deleting skill...");
            const response = await deleteSkill(token, skill.id);

            toast.dismiss(toastId);

            if (!response.status) {
                // Handle error case - skill cannot be deleted
                let errorMsg = "Failed to delete skill";

                if (typeof response === 'string') {
                    try {
                        const parsed = JSON.parse(response);
                        errorMsg = parsed.error?.msg || errorMsg;
                    } catch {
                        // Keep default message
                    }
                } else if (response.error?.msg) {
                    errorMsg = response.error.msg;
                }

                setErrorMessage(errorMsg);
                toast.error(errorMsg);
                return;
            }

            // Success case
            const successMsg = response.data?.[0]?.msg || "Skill deleted successfully";
            toast.success(successMsg);
            onSuccess?.();
            onOpenChange?.(false);
        } catch (error) {
            console.error("Error deleting skill:", error);
            const errorMsg = "Failed to delete skill. Please try again.";
            setErrorMessage(errorMsg);
            toast.error(errorMsg);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5 text-destructive" />
                        Confirm Deletion
                    </AlertDialogTitle>
                    <AlertDialogDescription className="space-y-2">
                        <p>
                            Are you sure you want to delete the skill{" "}
                            <span className="font-medium text-foreground">
                                "{skill?.name}"
                            </span>
                            ?
                        </p>

                        {errorMessage && (
                            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
                                <p className="text-sm text-destructive font-medium">
                                    {errorMessage}
                                </p>
                            </div>
                        )}

                        {!errorMessage && (
                            <p className="text-sm text-muted-foreground">
                                This action cannot be undone. The skill will be permanently removed from the system.
                            </p>
                        )}
                    </AlertDialogDescription>
                </AlertDialogHeader>

                <div className="flex justify-between gap-2">
                    <AlertDialogCancel disabled={isSubmitting} className="cursor-pointer">
                        Cancel
                    </AlertDialogCancel>

                    {!errorMessage ? (
                        <AlertDialogAction
                            onClick={handleDelete}
                            disabled={isSubmitting}
                            className="bg-destructive text-primary-foreground hover:bg-destructive/80 gap-2 cursor-pointer"
                        >
                            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                            Delete Skill
                        </AlertDialogAction>
                    ) : (
                        <AlertDialogAction
                            onClick={() => {
                                setErrorMessage("");
                                onOpenChange?.(false);
                            }}
                            className="bg-primary text-primary-foreground hover:bg-primary/90"
                        >
                            Close
                        </AlertDialogAction>
                    )}
                </div>
            </AlertDialogContent>
        </AlertDialog>
    );
}