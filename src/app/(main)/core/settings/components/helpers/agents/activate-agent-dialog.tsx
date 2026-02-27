"use client";

import { useCallback, useState, useEffect, useRef } from "react";
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { AlertTriangle, CheckCircle2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { activateAgent } from "../../../services";
import type { ActivateAgentResponse } from "../../../types/agents";

interface ActivateAgentDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    agentId: number | null;
    agentName: string;
    userSource: string;
    onActivateSuccess?: () => void;
}

type DialogState = "confirming" | "error" | "success";

export function ActivateAgentDialog({
    open,
    onOpenChange,
    agentId,
    agentName,
    userSource,
    onActivateSuccess,
}: ActivateAgentDialogProps) {
    const [state, setState] = useState<DialogState>("confirming");
    const [error, setError] = useState<string | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const loadingToastIdRef = useRef<string | number | null>(null);

    // Reset state when dialog opens
    useEffect(() => {
        if (open) {
            setState("confirming");
            setError(null);
            setIsProcessing(false);
        }
    }, [open]);

    const handleConfirmActivate = useCallback(async () => {
        // Defensive check: ensure we have agentId before proceeding
        if (!agentId || agentId <= 0) {
            console.error("[ActivateAgentDialog] Invalid agentId:", agentId);
            console.error("[ActivateAgentDialog] agentName:", agentName);
            console.error("[ActivateAgentDialog] userSource:", userSource);
            toast.error("Unable to identify agent for activation. Please close the dialog and try again.");
            return;
        }

        setIsProcessing(true);
        
        // Show loading toast and store the ID
        loadingToastIdRef.current = toast.loading("Activating agent...");

        try {
            const token = localStorage.getItem("token");
            if (!token) {
                throw new Error("Authentication token not found");
            }
            
            const response = await activateAgent(token, agentId);
            
            // Check if the response indicates an error
            if (response.status === false) {
                throw new Error(
                    (response.data?.[0]?.msg as string) || "Failed to activate agent"
                );
            }

            // Success response
            if (loadingToastIdRef.current) {
                toast.dismiss(loadingToastIdRef.current);
                loadingToastIdRef.current = null;
            }
            toast.success(`${agentName} has been activated successfully.`, {
                duration: 4000,
            });

            setState("success");

            // Close dialog after a short delay
            setTimeout(() => {
                onOpenChange(false);
                onActivateSuccess?.();
            }, 1500);
        } catch (err) {
            console.error("[ActivateAgentDialog] Error during activation:", err);
            if (loadingToastIdRef.current) {
                toast.dismiss(loadingToastIdRef.current);
                loadingToastIdRef.current = null;
            }
            const errorMsg =
                err instanceof Error ? err.message : "An error occurred during activation";
            setError(errorMsg);
            setState("error");
            toast.error(errorMsg);
        } finally {
            setIsProcessing(false);
        }
    }, [agentId, agentName, onOpenChange, onActivateSuccess]);

    const handleCancel = useCallback(() => {
        if (!isProcessing) {
            onOpenChange(false);
        }
    }, [isProcessing, onOpenChange]);

    // CONFIRMING STATE - Initial confirmation dialog
    if (state === "confirming") {
        return (
            <AlertDialog open={open} onOpenChange={onOpenChange}>
                <AlertDialogContent className="max-w-md">
                    <AlertDialogHeader>
                        <div className="flex items-center gap-3">
                            <AlertTriangle className="h-6 w-6 text-blue-600 dark:text-blue-500" />
                            <AlertDialogTitle className="text-base">
                                Activate Agent?
                            </AlertDialogTitle>
                        </div>
                        <AlertDialogDescription className="text-sm mt-2">
                            Are you sure you want to activate{" "}
                            <span className="font-semibold text-foreground">
                                {agentName || "this agent"}
                            </span>
                            ? This agent will be able to access the system again.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter className="gap-2 sm:justify-between">
                        <Button
                            variant="outline"
                            onClick={handleCancel}
                            disabled={isProcessing}
                            className="cursor-pointer"
                        >
                            Cancel
                        </Button>
                        <Button
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleConfirmActivate();
                            }}
                            disabled={isProcessing}
                            className="bg-green-600 hover:bg-green-700 cursor-pointer text-white"
                        >
                            {isProcessing ? "Activating..." : "Activate Agent"}
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        );
    }

    // ERROR STATE - General error occurred
    if (state === "error") {
        return (
            <AlertDialog open={open} onOpenChange={onOpenChange}>
                <AlertDialogContent className="max-w-md">
                    <AlertDialogHeader>
                        <div className="flex items-center gap-3">
                            <AlertCircle className="h-6 w-6 text-red-600 dark:text-red-500" />
                            <AlertDialogTitle className="text-base">
                                Activation Failed
                            </AlertDialogTitle>
                        </div>
                        <AlertDialogDescription className="text-sm mt-2 text-red-700 dark:text-red-300">
                            {error || "An unexpected error occurred"}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <Button variant="outline" onClick={handleCancel} disabled={isProcessing}>
                            Close
                        </Button>
                        <Button
                            variant="default"
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setState("confirming");
                                setError(null);
                            }}
                            disabled={isProcessing}
                        >
                            Try Again
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        );
    }

    // SUCCESS STATE - Agent activated successfully
    if (state === "success") {
        return (
            <AlertDialog open={open} onOpenChange={onOpenChange}>
                <AlertDialogContent className="max-w-md">
                    <AlertDialogHeader>
                        <div className="flex items-center gap-3">
                            <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-500" />
                            <AlertDialogTitle className="text-base">
                                Agent Activated
                            </AlertDialogTitle>
                        </div>
                        <AlertDialogDescription className="text-sm mt-2 text-green-700 dark:text-green-300">
                            {agentName} has been successfully activated.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                </AlertDialogContent>
            </AlertDialog>
        );
    }

    return null;
}
