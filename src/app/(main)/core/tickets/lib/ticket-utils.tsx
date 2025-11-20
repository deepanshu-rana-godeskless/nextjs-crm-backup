// Navigation utility for ticket details page
import { useRouter } from 'next/navigation';
import { getApiBaseUrl } from "@/lib/api-utils";
import { toast } from "sonner";
import * as React from "react";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuLabel, DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { EllipsisVertical } from "lucide-react";


export function useGoToTicketDetails() {
    const router = useRouter();
    return (ticketId: string | number) => {
        router.push(`/core/tickets/${ticketId}`);
    };
}

export function handleViewDetails(ticketId: string | number) {
    const baseUrl = getApiBaseUrl();
    const url = `${baseUrl}/#/ticket/details/${ticketId}`;
    window.open(url, "_blank", "noopener,noreferrer");
}

// Utility function to get the display ticket ID (fw_ticket_id or fallback to id)
export function getTicketDisplayId(ticket: { fw_ticket_id?: string | number; id: string | number }): string {
    return ticket.fw_ticket_id || ticket.id ? `TC-${ticket.fw_ticket_id ?? ticket.id}` : "TC-NA";
}

// Utility to get user role from localStorage (client-side only)
export function getUserRole(): string | undefined {
    if (typeof window !== "undefined") {
        const info = localStorage.getItem("personal_info");
        if (info) {
            try {
                return JSON.parse(info).role;
            } catch { }
        }
    }
    return undefined;
}

// Utility for modular requester display logic
export function getRequesterDisplay(ticket: {
    requester_name?: string;
    requester_email?: string;
    requestor_info?: { is_deleted?: boolean };
}, userRole?: string): React.ReactNode {
    // Hide for "Normal User" role
    if (userRole === "Normal User") return null;
    if (ticket.requestor_info?.is_deleted) {
        return (
            <span className="text-xs text-muted-foreground">
                {ticket.requester_email}
                <span className="ml-1 px-1 rounded bg-destructive/10 text-destructive border border-destructive/20">DELETED</span>
            </span>
        );
    }
    return ticket.requester_name || ticket.requester_email || "Unknown";
}

// Utility to get crmType from localStorage (client-side only)
export function getCrmType(): string | undefined {
    if (typeof window !== "undefined") {
        const info = localStorage.getItem("client_info");
        if (info) {
            try {
                return JSON.parse(info).crm_type;
            } catch { }
        }
    }
    return undefined;
}

// Utility for modular actions menu logic
export function getTicketActions(
    ticket: {
        id: string | number;
        fw_ticket_id?: string | number;
        ticket_status?: string;
        disable_schedule?: boolean;
        is_child_ticket_open?: boolean;
    },
    meta?: Record<string, any>
): React.ReactNode {
    // Hide dropdown if crmType !== 'GoDeskless' or userRole === 'Normal User'
    const crmType = getCrmType();
    const userRole = getUserRole();
    if (crmType !== 'GoDeskless' || userRole === 'Normal User') return null;
    const isDisabled = ticket.ticket_status === "Closed" || ticket.disable_schedule;
    // trialExpired from cookies (pass via meta)
    const trialExpired = meta?.trialExpired;
    const token = meta?.token;
    const params = meta?.params;
    const page = meta?.page;
    const cookies = meta?.cookies;
    const onTicketDeleted = meta?.onTicketDeleted;
    // Move async delete logic to a separate function
    function handleDeleteTicket() {
        if (isDisabled || ticket.is_child_ticket_open || trialExpired) return;
        (async () => {
            try {
                const res = await meta?.deleteTicket?.(token, ticket.id, cookies);
                if (res?.status) {
                    if (res.data?.[0]?.msg) {
                        toast.success(res.data[0].msg);
                    }
                    if (meta?.getAllTicketsList && token && params) {
                        const updated = await meta.getAllTicketsList(token, params, page, cookies);
                        onTicketDeleted?.(updated);
                    }
                } else {
                    toast.error("Failed to delete ticket");
                }
            } catch (err) {
                toast.error("Error deleting ticket");
            }
        })();
    }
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
                    onClick={() => navigator.clipboard.writeText(ticket.fw_ticket_id ? String(ticket.fw_ticket_id) : String(ticket.id))}
                >
                    Copy ticket ID
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                 <DropdownMenuItem
                    disabled={isDisabled}
                    onClick={() => !isDisabled && handleViewDetails(ticket.id)}
                >
                    Schedule Visit
                </DropdownMenuItem>
                <DropdownMenuItem
                    disabled={isDisabled}
                    onClick={() => meta?.goToTicketDetails?.(ticket.id)}
                    tabIndex={0}
                    aria-label={`View details for ticket ${ticket.id}`}
                    onKeyDown={e => { if ((e.key === 'Enter' || e.key === ' ') && !isDisabled) meta?.goToTicketDetails?.(ticket.id); }}
                >
                    View Ticket Details
                </DropdownMenuItem>
                <DropdownMenuItem
                    disabled={isDisabled || ticket.is_child_ticket_open || trialExpired}
                    aria-label="Delete Ticket"
                    onClick={handleDeleteTicket}
                >
                    Delete Ticket
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}