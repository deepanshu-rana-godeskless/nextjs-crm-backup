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
import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertTriangle, CheckCircle2, AlertCircle, Ban } from "lucide-react";
import { toast } from "sonner";
import { deactivateAgent } from "../../../services";
import type { DeactivateAgentResponse, WorkOrderItem } from "../../../types/agents";

interface DeactivateAgentDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    agentId: number | null;
    agentName: string;
    userSource: string;
    onDeactivateSuccess?: () => void;
}

type DialogState = "confirming" | "has-references" | "error" | "success";

export function DeactivateAgentDialog({
    open,
    onOpenChange,
    agentId,
    agentName,
    userSource,
    onDeactivateSuccess,
}: DeactivateAgentDialogProps) {
    const [state, setState] = useState<DialogState>("confirming");
    const [references, setReferences] = useState<WorkOrderItem[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const loadingToastIdRef = useRef<string | number | null>(null);

    // Reset state when dialog opens
    useEffect(() => {
        if (open) {
            setState("confirming");
            setReferences([]);
            setError(null);
            setIsProcessing(false);
        }
    }, [open]);

    const handleConfirmDeactivate = useCallback(async () => {
        // Defensive check: ensure we have agentId before proceeding
        if (!agentId || agentId <= 0) {
            console.error("[DeactivateAgentDialog] Invalid agentId:", agentId);
            console.error("[DeactivateAgentDialog] agentName:", agentName);
            console.error("[DeactivateAgentDialog] userSource:", userSource);
            toast.error("Unable to identify agent for deactivation. Please close the dialog and try again.");
            return;
        }

        setIsProcessing(true);
        
        // Show loading toast and store the ID
        loadingToastIdRef.current = toast.loading("Deactivating agent...");

        try {
            const token = localStorage.getItem("token");
            if (!token) {
                throw new Error("Authentication token not found");
            }
            
            const response = await deactivateAgent(token, agentId);
            
            // Check if the response indicates an error
            if (response.status === false) {
                throw new Error(
                    (response.data?.[0]?.msg as string) || "Failed to deactivate agent"
                );
            }

            // Check if response has work orders (has open references)
            // If data is an array with objects containing 'id' but no 'success_code', it's a work order list
            if (
                response.data &&
                Array.isArray(response.data) &&
                response.data.length > 0 &&
                response.data[0].id &&
                !response.data[0].success_code
            ) {
                // This is a list of open work orders
                const workOrders = response.data as unknown as WorkOrderItem[];
                setReferences(workOrders);
                setState("has-references");
                if (loadingToastIdRef.current) {
                    toast.dismiss(loadingToastIdRef.current);
                    loadingToastIdRef.current = null;
                }
                return;
            }

            // Success response
            if (loadingToastIdRef.current) {
                toast.dismiss(loadingToastIdRef.current);
                loadingToastIdRef.current = null;
            }
            toast.success(`${agentName} has been deactivated successfully.`, {
                duration: 4000,
            });

            setState("success");

            // Close dialog after a short delay
            setTimeout(() => {
                onOpenChange(false);
                onDeactivateSuccess?.();
            }, 1500);
        } catch (err) {
            console.error("[DeactivateAgentDialog] Error during deactivation:", err);
            if (loadingToastIdRef.current) {
                toast.dismiss(loadingToastIdRef.current);
                loadingToastIdRef.current = null;
            }
            const errorMsg =
                err instanceof Error ? err.message : "An error occurred during deactivation";
            setError(errorMsg);
            setState("error");
            toast.error(errorMsg);
        } finally {
            setIsProcessing(false);
        }
    }, [agentId, agentName, onOpenChange, onDeactivateSuccess]);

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
                            <AlertTriangle className="h-6 w-6 text-yellow-600 dark:text-yellow-500" />
                            <AlertDialogTitle className="text-base">
                                Deactivate Agent?
                            </AlertDialogTitle>
                        </div>
                        <AlertDialogDescription className="text-sm mt-2">
                            Are you sure you want to deactivate{" "}
                            <span className="font-semibold text-foreground">
                                {agentName || "this agent"}
                            </span>
                            ? This action{" "}
                            <span className="font-semibold text-foreground">
                                cannot be undone
                            </span>
                            .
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
                            variant="destructive"
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                handleConfirmDeactivate();
                            }}
                            disabled={isProcessing}
                            className="bg-red-600 hover:bg-red-700 cursor-pointer"
                        >
                            {isProcessing ? "Deactivating..." : "Deactivate Agent"}
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        );
    }

    // HAS REFERENCES STATE - Agent has open work orders
    if (state === "has-references") {
        return (
            <AlertDialog open={open} onOpenChange={onOpenChange}>
                <AlertDialogContent className="max-w-lg">
                    <AlertDialogHeader>
                        <div className="flex items-center gap-3">
                            <Ban className="h-6 w-6 text-red-600 dark:text-red-500" />
                            <AlertDialogTitle className="text-base">
                                Cannot Deactivate Agent
                            </AlertDialogTitle>
                        </div>
                        <AlertDialogDescription className="text-sm mt-2">
                            <p className="mb-3">
                                Sorry! You cannot deactivate this agent as this agent is
                                already mapped with open visits.
                            </p>
                            <p className="font-semibold text-foreground mb-2">
                                Following are the visits associated with the above agent:
                            </p>
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    {/* Scrollable list of work orders */}
                    <ScrollArea className="border rounded-lg bg-muted/30 max-h-[300px]">
                        <div className="p-3 space-y-2">
                            {references.map((ref) => (
                                <div
                                    key={ref.id}
                                    className="flex items-start gap-2 text-sm py-2 px-2 rounded hover:bg-muted/50 transition-colors"
                                >
                                    <span className="text-muted-foreground font-medium flex-shrink-0 min-w-fit">
                                        #{ref.id} -
                                    </span>
                                    <span className="text-foreground break-words">
                                        {ref.subject}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </ScrollArea>

                    <AlertDialogFooter>
                        <Button variant="outline" onClick={handleCancel}>
                            Close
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
                                Deactivation Failed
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

    // SUCCESS STATE - Agent deactivated successfully
    if (state === "success") {
        return (
            <AlertDialog open={open} onOpenChange={onOpenChange}>
                <AlertDialogContent className="max-w-md">
                    <AlertDialogHeader>
                        <div className="flex items-center gap-3">
                            <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-500" />
                            <AlertDialogTitle className="text-base">
                                Agent Deactivated
                            </AlertDialogTitle>
                        </div>
                        <AlertDialogDescription className="text-sm mt-2 text-green-700 dark:text-green-300">
                            {agentName} has been successfully deactivated.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                </AlertDialogContent>
            </AlertDialog>
        );
    }

    return null;
}
