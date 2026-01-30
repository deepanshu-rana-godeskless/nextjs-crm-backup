"use client";

import * as React from "react";
import { toast } from "sonner";
import { Loader2, AlertTriangle, Users, FileText } from "lucide-react";

import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { toggleSkillStatus } from "../../../services";
import type { Skill } from "../../../types/skills";

interface User {
    id: number;
    email: string;
    full_name: string;
    phone_number?: string;
    country_code?: string;
    role: string;
}

interface Ticket {
    id: string;
    subject: string;
}

interface ToggleSkillStatusDialogProps {
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    skill?: Skill;
    newStatus: boolean;
    onSuccess?: () => void;
}

export function ToggleSkillStatusDialog({
    open = false,
    onOpenChange,
    skill,
    newStatus,
    onSuccess,
}: ToggleSkillStatusDialogProps) {
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const [warningUsers, setWarningUsers] = React.useState<User[]>([]);
    const [warningTickets, setWarningTickets] = React.useState<Ticket[]>([]);
    const [errorMessage, setErrorMessage] = React.useState<string>("");
    const [warningMode, setWarningMode] = React.useState<'users' | 'tickets' | 'none'>('none');

    // Reset state when dialog opens/closes
    React.useEffect(() => {
        if (!open) {
            setWarningUsers([]);
            setWarningTickets([]);
            setErrorMessage("");
            setWarningMode('none');
        }
    }, [open]);

    const handleToggleStatus = async (force: boolean = false) => {
        const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
        if (!token || !skill?.id) {
            toast.error("Missing required information");
            return;
        }

        try {
            setIsSubmitting(true);
            setErrorMessage("");

            const payload = {
                is_active: newStatus,
                ...(force && { force: true })
            };

            const toastId = toast.loading(newStatus ? "Activating skill..." : "Deactivating skill...");
            const response = await toggleSkillStatus(token, skill.id, payload);

            toast.dismiss(toastId);

            console.log("Toggle skill status response:", response);
            let apiResponse = response;
            if (response.status === false && response.error?.message) {
                try {
                    apiResponse = JSON.parse(response.error.message);
                    console.log("Parsed API response from error:", apiResponse);
                } catch {
                    // If parsing fails, keep the original response
                    console.log("Failed to parse error message as JSON");
                }
            }

            // Handle success response
            if (apiResponse.success_code && apiResponse.msg) {
                toast.success(apiResponse.msg);
                onSuccess?.();
                onOpenChange?.(false);
                return;
            }

            // Handle user warning response (for deactivation) - PRIORITY OVER ERROR CODES
            if (apiResponse.users && Array.isArray(apiResponse.users) && apiResponse.users.length > 0) {
                console.log("Setting users warning mode with users:", apiResponse.users);
                setWarningUsers(apiResponse.users);
                setWarningMode('users');
                return;
            }

            // Handle ticket warning response - PRIORITY OVER ERROR CODES  
            if (apiResponse.skill_ticket_id && Array.isArray(apiResponse.skill_ticket_id) && apiResponse.skill_ticket_id.length > 0) {
                console.log("Setting tickets warning mode with tickets:", apiResponse.skill_ticket_id);
                setWarningTickets(apiResponse.skill_ticket_id);
                setErrorMessage(apiResponse.msg || "This skill is mapped with open tickets.");
                setWarningMode('tickets');
                return;
            }

            // Handle generic error (only if no specific warnings above)
            if (apiResponse.error_code && apiResponse.msg) {
                console.log("Setting error message:", apiResponse.msg);
                setErrorMessage(apiResponse.msg);
                setWarningMode('none');
                toast.error(apiResponse.msg);
                return;
            }

            // Fallback error - keep dialog open
            const errorMsg = `Failed to ${newStatus ? 'activate' : 'deactivate'} skill`;
            setErrorMessage(errorMsg);
            setWarningMode('none');
            toast.error(errorMsg);
        } catch (error) {
            console.error("Error toggling skill status:", error);
            const errorMsg = `Failed to ${newStatus ? 'activate' : 'deactivate'} skill. Please try again.`;
            setErrorMessage(errorMsg);
            setWarningMode('none');
            toast.error(errorMsg);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleConfirmWithUsers = () => {
        handleToggleStatus(true); // Force deactivation
    };

    const handleCancel = () => {
        setWarningUsers([]);
        setWarningTickets([]);
        setErrorMessage("");
        setWarningMode('none');
        onOpenChange?.(false);
    };

    const getDialogTitle = () => {
        if (warningMode === 'tickets') {
            return "Cannot Deactivate Skill";
        }
        return "Confirm Status Change";
    };

    const getDialogDescription = () => {
        if (warningMode === 'users') {
            return "This skill is assigned to the below user(s). If you deactivate, it will be removed against the user(s).";
        }
        if (warningMode === 'tickets') {
            return errorMessage;
        }
        return `Are you sure you want to ${newStatus ? 'activate' : 'deactivate'} the skill "${skill?.name}"?`;
    };

    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent className="max-w-md">
                <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5 text-destructive" />
                        {getDialogTitle()}
                    </AlertDialogTitle>
                    <AlertDialogDescription className="space-y-3">
                        <p>{getDialogDescription()}</p>

                        {/* Users Warning */}
                        {warningMode === 'users' && warningUsers.length > 0 && (
                            <div className="space-y-2">
                                <div className="flex items-center gap-2 text-sm font-medium">
                                    <Users className="h-4 w-4" />
                                    Assigned Users ({warningUsers.length})
                                </div>
                                <ScrollArea className="h-32 w-full border rounded-md p-2">
                                    {warningUsers.map((user, index) => (
                                        <div key={user.id} className="text-sm py-1">
                                            <div className="font-medium">{user.full_name}</div>
                                            <div className="text-muted-foreground text-xs">
                                                {user.email} • {user.role}
                                            </div>
                                            {index < warningUsers.length - 1 && <Separator className="my-1" />}
                                        </div>
                                    ))}
                                </ScrollArea>
                                <p className="text-sm">Do you want to deactivate the selected skill?</p>
                            </div>
                        )}

                        {/* Tickets Warning */}
                        {warningMode === 'tickets' && warningTickets.length > 0 && (
                            <div className="space-y-2">
                                <div className="flex items-center gap-2 text-sm font-medium">
                                    <FileText className="h-4 w-4" />
                                    Following are the tickets associated with the above skill -
                                </div>
                                <ScrollArea className="h-32 w-full border rounded-md p-2">
                                    {warningTickets.map((ticket, index) => (
                                        <div key={ticket.id} className="text-sm py-1">
                                            <div className="font-medium">#{ticket.id}</div>
                                            <div className="text-muted-foreground text-xs">
                                                {ticket.subject}
                                            </div>
                                            {index < warningTickets.length - 1 && <Separator className="my-1" />}
                                        </div>
                                    ))}
                                </ScrollArea>
                            </div>
                        )}

                        {/* Generic Error */}
                        {warningMode === 'none' && errorMessage && (
                            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
                                <p className="text-sm text-destructive font-medium">
                                    {errorMessage}
                                </p>
                            </div>
                        )}
                    </AlertDialogDescription>
                </AlertDialogHeader>

                <div className="flex justify-between gap-2">
                    <AlertDialogCancel disabled={isSubmitting} onClick={handleCancel} className="cursor-pointer">
                        Cancel
                    </AlertDialogCancel>

                    {/* Show confirm button only for users warning or initial confirmation */}
                    {(warningMode === 'users' || (warningMode === 'none' && !errorMessage)) && (
                        <Button
                            onClick={warningMode === 'users' ? handleConfirmWithUsers : () => handleToggleStatus(false)}
                            disabled={isSubmitting}
                            variant={!newStatus ? 'destructive' : 'default'}
                            className="gap-2 cursor-pointer hover:!bg-destructive/80"
                        >
                            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                            {warningMode === 'users'
                                ? 'Confirm Deactivate'
                                : newStatus
                                    ? 'Activate Skill'
                                    : 'Deactivate Skill'}
                        </Button>
                    )}
                </div>
            </AlertDialogContent>
        </AlertDialog>
    );
}