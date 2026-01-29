"use client";

import * as React from "react";
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertTriangle, Trash2, X, ExternalLink, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { deleteAgent } from "../../../services/index";
import type { AgentRow, AgentOpenVisitItem, DeleteAgentPayload } from "../../../types/agents";

interface ConfirmAgentDeleteDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    agent: AgentRow | null;
    onDeleteSuccess?: () => void;
}

export function ConfirmAgentDeleteDialog({
    open,
    onOpenChange,
    agent,
    onDeleteSuccess,
}: ConfirmAgentDeleteDialogProps) {
    const [isDeleting, setIsDeleting] = React.useState(false);
    const [openVisits, setOpenVisits] = React.useState<AgentOpenVisitItem[]>([]);
    const [hasOpenVisits, setHasOpenVisits] = React.useState(false);

    // Reset state when dialog opens/closes
    React.useEffect(() => {
        if (!open) {
            setOpenVisits([]);
            setHasOpenVisits(false);
        }
    }, [open]);

    const displayName = agent?.full_name || "";
    const email = agent?.email || "";

    const handleConfirmDelete = async () => {
        if (!agent) return;

        setIsDeleting(true);
        const toastId = toast.loading("Deleting agent...");

        try {
            const token = localStorage.getItem("token");
            if (!token) throw new Error("No access token found");

            // Build delete payload from agent data
            const payload: DeleteAgentPayload = {
                id: agent.id,
                email: agent.email,
                full_name: agent.full_name,
                is_staff: agent.is_staff,
                is_active: agent.is_active,
                is_superuser: agent.is_superuser,
                is_email_verified: agent.is_email_verified,
                is_dispatcher_verified: agent.is_dispatcher_verified,
                is_deactivated: agent.is_deactivated,
                is_deleted: agent.is_deleted,
                is_audetemi_user: agent.is_audetemi_user,
                agent_role: agent.agent_role,
                agent_type: agent.agent_type,
                componant_name: agent.componant_name || "web",
                country_code: agent.country_code,
                date_joined: agent.date_joined,
                dedicated_location: agent.dedicated_location,
                first_name: agent.first_name,
                last_name: agent.last_name,
                fw_time_zone: agent.fw_time_zone,
                multi_role: agent.multi_role,
                phone_number: agent.phone_number,
                responder_id: agent.responder_id,
                role: agent.role,
                source: agent.source,
                user_location: agent.user_location,
            };

            const response = await deleteAgent(token, payload);

            toast.dismiss(toastId);

            if (response.status && response.data && response.data.length > 0) {
                const firstItem = response.data[0];

                // Check if it's a success message
                if ("msg" in firstItem && typeof firstItem.msg === "string") {
                    toast.success(firstItem.msg || "Agent deleted successfully");
                    onDeleteSuccess?.();
                    onOpenChange(false);
                } else if ("id" in firstItem && "subject" in firstItem) {
                    // It's open visits array - cannot delete
                    const visits = response.data as AgentOpenVisitItem[];
                    setOpenVisits(visits);
                    setHasOpenVisits(true);
                }
            } else {
                throw new Error("Failed to delete agent");
            }
        } catch (err: any) {
            toast.dismiss(toastId);
            toast.error(err.message || "Failed to delete agent");
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent className="max-w-md max-h-[85vh] flex flex-col">
                <AlertDialogHeader className="flex-shrink-0">
                    <AlertDialogTitle className="flex items-center gap-2">
                        {hasOpenVisits ? (
                            <>
                                <AlertTriangle className="h-5 w-5 text-amber-500" />
                                Cannot Delete Agent
                            </>
                        ) : (
                            <>
                                <Trash2 className="h-5 w-5 text-destructive" />
                                Delete Agent
                            </>
                        )}
                    </AlertDialogTitle>
                    <AlertDialogDescription asChild>
                        <div className="space-y-4">
                            {hasOpenVisits ? (
                                /* Open Visits Warning */
                                <div className="space-y-2">
                                    <p className="text-sm text-amber-600 dark:text-amber-400">
                                        Sorry! You cannot delete this agent as this agent is already mapped with open visits.
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Following are the visits associated with the above agent:
                                    </p>

                                    <div className="h-[250px] w-full overflow-hidden rounded-md border">
                                        <ScrollArea className="h-full w-full">
                                            <div className="p-2 space-y-2 w-full">
                                                {openVisits.map((visit) => (
                                                    <div
                                                        key={visit.id}
                                                        className="flex items-center gap-2 p-2 bg-muted/30 rounded-md w-full overflow-hidden"
                                                    >
                                                        <Badge variant="outline" className="shrink-0">
                                                            #{visit.id}
                                                        </Badge>
                                                        <span className="text-sm truncate flex-1 min-w-0" title={visit.subject}>
                                                            {visit.subject}
                                                        </span>
                                                        <ExternalLink className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                                                    </div>
                                                ))}
                                            </div>
                                        </ScrollArea>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    {/* Confirmation Message */}
                                    <p className="text-sm text-foreground">
                                        Are you sure you want to delete this agent? This action cannot be undone.
                                    </p>

                                    {/* Agent Info */}
                                    <div className="bg-muted/50 rounded-md p-3 space-y-1">
                                        <p className="font-medium text-foreground">
                                            {displayName}
                                        </p>
                                        {email && (
                                            <p className="text-sm text-muted-foreground">
                                                {email}
                                            </p>
                                        )}
                                    </div>
                                </>
                            )}
                        </div>
                    </AlertDialogDescription>
                </AlertDialogHeader>

                <AlertDialogFooter className="sm:justify-between flex-shrink-0">
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={isDeleting}
                        className="cursor-pointer"
                    >
                        <X className="mr-1.5 h-4 w-4" />
                        {hasOpenVisits ? "Close" : "Cancel"}
                    </Button>

                    {!hasOpenVisits && (
                        <Button
                            variant="destructive"
                            onClick={handleConfirmDelete}
                            disabled={isDeleting}
                            className="cursor-pointer"
                        >
                            {isDeleting ? (
                                <>
                                    <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                                    Deleting...
                                </>
                            ) : (
                                <>
                                    <Trash2 className="mr-1.5 h-4 w-4" />
                                    Confirm Delete
                                </>
                            )}
                        </Button>
                    )}
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
