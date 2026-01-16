"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getApiBaseUrl } from "@/lib/api-utils";
import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { EllipsisVertical, CalendarCheck2, Eye, Trash2 } from "lucide-react";
import { toastError, toastSuccess } from "@/components/ui/sonner";

/* -------------------------------------------------------------------------- */
/*                            ACTION DISABLE LOGIC                             */
/* -------------------------------------------------------------------------- */

export function isTicketActionDisabled(ticket: any, meta: any) {
    const baseDisabled = ticket.ticket_status === "Closed" || ticket.disable_schedule;
    const trialExpired = meta?.trialExpired;

    return {
        schedule: baseDisabled,
        view: baseDisabled,
        delete: ticket.is_child_ticket_open || trialExpired,
    };
}

/* -------------------------------------------------------------------------- */
/*                            ACTION HANDLERS                                  */
/* -------------------------------------------------------------------------- */

export function handleScheduleVisit(ticket: any, meta: any) {
    const { schedule } = isTicketActionDisabled(ticket, meta);
    if (schedule) return;

    // Allow override
    if (meta?.goToScheduleVisit) {
        meta.goToScheduleVisit(ticket.id);
        return;
    }

    // Default fallback
    const baseUrl = getApiBaseUrl();
    const url = `${baseUrl}/#/ticket/details/${ticket.id}`;
    window.open(url, "_blank", "noopener,noreferrer");
}

export function handleViewDetails(ticket: any, meta: any) {
    const { view } = isTicketActionDisabled(ticket, meta);
    if (view) return;

    if (meta?.goToTicketDetails) {
        meta.goToTicketDetails(ticket.id);
        return;
    }

    toastError("View Details action not available");
}

export async function handleDeleteTicket(ticket: any, meta: any) {
    const { delete: deleteDisabled } = isTicketActionDisabled(ticket, meta);
    if (deleteDisabled) return;

    try {
        const result = await meta?.deleteTicket?.(meta?.token, ticket.id, meta?.cookies);

        if (result?.status) {
            const message = result?.data?.[0]?.msg;
            if (message) toastSuccess(message);

            if (meta?.getAllTicketsList && meta?.token && meta?.params) {
                const updated = await meta.getAllTicketsList(
                    meta.token,
                    meta.params,
                    meta.page,
                    meta.cookies
                );
                meta?.onTicketDeleted?.(updated);
            }
        } else {
            toastError("Failed to delete ticket");
        }
    } catch {
        toastError("Error deleting ticket");
    }
}

/* -------------------------------------------------------------------------- */
/*                           ICON ACTION COMPONENT FOR GRID VIEW              */
/* -------------------------------------------------------------------------- */

export function TicketActionsIcons({ ticket, meta }: { ticket: any; meta: any }) {
    const crmType = getCrmType();
    const userRole = getUserRole();
    const disabled = isTicketActionDisabled(ticket, meta);

    if (crmType !== "GoDeskless" || userRole === "Normal User") return null;

    return (
        <div className="flex justify-evenly gap-2 items-center">
            {/* <button
                aria-label="Schedule Visit"
                disabled={disabled.schedule}
                className={`p-1 rounded hover:bg-muted ${disabled.schedule ? "opacity-50 cursor-not-allowed" : ""}`}
                onClick={() => handleScheduleVisit(ticket, meta)}
            >
                <CalendarCheck2 className="h-5 w-5" />
            </button> */}
            {/* 
            <button
                aria-label="View Ticket Details"
                // disabled={disabled.view}
                disabled={true}
                // className={`p-1 rounded hover:bg-muted ${disabled.view ? "opacity-50 cursor-not-allowed" : ""}`}
                className={`p-1 rounded hover:bg-muted opacity-50 cursor-not-allowed`}
                onClick={() => handleViewDetails(ticket, meta)}
            >
                <Eye className="h-5 w-5" />
            </button> */}

            <button
                aria-label="Delete Ticket"
                disabled={disabled.delete}
                className={`p-1 rounded hover:bg-muted text-destructive ${disabled.delete ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                onClick={() => handleDeleteTicket(ticket, meta)}
            >
                <Trash2 className="h-5 w-5" />
            </button>
        </div>
    );
}

/* -------------------------------------------------------------------------- */
/*                             NAVIGATION HOOK                                 */
/* -------------------------------------------------------------------------- */

export function useGoToTicketDetails() {
    const router = useRouter();
    return (ticketId: string | number) => {
        router.push(`/core/tickets/${ticketId}`);
    };
}

/* -------------------------------------------------------------------------- */
/*                               UTILITIES                                      */
/* -------------------------------------------------------------------------- */

export function getTicketDisplayId(ticket: any): string {
    const id = ticket.fw_ticket_id ?? ticket.id;
    return id ? `TC-${id}` : "TC-NA";
}

export function getUserRole(): string | undefined {
    if (typeof window === "undefined") return;

    try {
        return JSON.parse(localStorage.getItem("personal_info") || "{}")?.role;
    } catch {
        return undefined;
    }
}

export function getRequesterDisplay(ticket: any, userRole?: string): React.ReactNode {
    if (userRole === "Normal User") return null;
    if (ticket.requestor_info?.is_deleted) {
        return (
            <span className="text-xs text-muted-foreground">
                {ticket.requester_email}
                <span className="ml-1 px-1 rounded bg-destructive/10 text-destructive border border-destructive/20">
                    DELETED
                </span>
            </span>
        );
    }
    return ticket.requester_name || ticket.requester_email || "Unknown";
}

export function getCrmType(): string | undefined {
    if (typeof window === "undefined") return;

    try {
        return JSON.parse(localStorage.getItem("client_info") || "{}")?.crm_type;
    } catch {
        return undefined;
    }
}

/* -------------------------------------------------------------------------- */
/*                           DROPDOWN ACTION MENU                              */
/* -------------------------------------------------------------------------- */

export function getTicketActions(ticket: any, meta?: Record<string, any>) {
    const crmType = getCrmType();
    const userRole = getUserRole();

    if (crmType !== "GoDeskless" || userRole === "Normal User") return null;
    const disabled = isTicketActionDisabled(ticket, meta);

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0">
                    <EllipsisVertical className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuLabel>Actions</DropdownMenuLabel>

                    <DropdownMenuItem
                        onClick={() => {
                            navigator.clipboard.writeText(
                                String(ticket.fw_ticket_id ?? ticket.id)
                            );
                            toast.success("Ticket ID copied to clipboard");
                        }}
                    >
                        Copy Ticket ID
                    </DropdownMenuItem>
                <DropdownMenuSeparator />
                {/* <DropdownMenuItem
                    disabled={disabled.schedule}
                    onClick={() => !disabled.schedule && handleScheduleVisit(ticket, meta)}
                >
                    Schedule Visit
                </DropdownMenuItem> */}
                <DropdownMenuItem
                    disabled={disabled.view}
                    onClick={() => handleViewDetails(ticket, meta)}
                    aria-label={`View details for ticket ${ticket.id}`}
                    onKeyDown={(e) => {
                        if ((e.key === "Enter" || e.key === " ") && !disabled.view) {
                            handleViewDetails(ticket, meta);
                        }
                    }}
                >
                    View Ticket Details
                </DropdownMenuItem>
                <DropdownMenuItem
                    disabled={disabled.delete}
                    onClick={() => handleDeleteTicket(ticket, meta)}
                >
                    Delete Ticket
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

/* -------------------------------------------------------------------------- */
/*                           CARD CLICK HOOK                                  */
/* -------------------------------------------------------------------------- */

/**
 * Custom hook for handling click and keyboard navigation in card-based views
 * (card-view, kanban-view, stack-view, etc.)
 * 
 * @param ticket - The ticket object
 * @param goToTicketDetails - Navigation callback function
 * @returns Object with handleClick and handleKeyDown functions
 */
export function useCardClick(
    ticket: any,
    goToTicketDetails: (id: string | number) => void
) {
    const handleClick = React.useCallback(
        (e: React.MouseEvent<HTMLElement>) => {
            // Prevent navigation if clicking on interactive elements
            const target = e.target as HTMLElement;

            // Check for interactive elements
            if (
                target.closest('[role="checkbox"]') ||
                target.closest('button') ||
                target.closest('[role="menuitem"]') ||
                target.closest('[role="menu"]') ||
                target.closest('a')
            ) {
                return;
            }

            // Check if text is selected
            const selection = window.getSelection();
            if (selection && selection.toString().length > 0) {
                return;
            }

            goToTicketDetails(ticket.id);
        },
        [ticket.id, goToTicketDetails]
    );

    const handleKeyDown = React.useCallback(
        (e: React.KeyboardEvent<HTMLElement>) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                goToTicketDetails(ticket.id);
            }
        },
        [ticket.id, goToTicketDetails]
    );

    return { handleClick, handleKeyDown };
}