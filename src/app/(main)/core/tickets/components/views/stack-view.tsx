"use client";
import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TicketFooterPagination } from "../containers/ticket-footer-pagination";
import type { TicketRow } from "../../types/ticket";
import { getTicketDisplayId, getRequesterDisplay, getUserRole, TicketActionsIcons, useGoToTicketDetails, useCardClick } from "../../lib/ticket-utils";
import { formatToIST, getBearerToken } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Ticket } from "lucide-react";
import { deleteTicket } from "../../services";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

// Priority styles (keep in sync with list/card views)
const PRIORITY_STYLES = {
    low: {
        badge: "bg-green-100 dark:bg-green-800/60 border border-green-200 dark:border-green-700",
        dot: "bg-green-400 dark:bg-green-300",
        text: "text-green-900 dark:text-green-100 font-semibold",
    },
    medium: {
        badge: "bg-yellow-100 dark:bg-yellow-700/60 border border-yellow-200 dark:border-yellow-600",
        dot: "bg-yellow-400 dark:bg-yellow-200",
        text: "text-yellow-900 dark:text-yellow-100 font-semibold",
    },
    high: {
        badge: "bg-red-100 dark:bg-red-800/60 border border-red-200 dark:border-red-700",
        dot: "bg-red-400 dark:bg-red-300",
        text: "text-red-900 dark:text-red-100 font-semibold",
    },
    urgent: {
        badge: "bg-pink-200 dark:bg-pink-900/80 border border-pink-300 dark:border-pink-800",
        dot: "bg-pink-500 dark:bg-pink-300",
        text: "text-pink-900 dark:text-pink-100 font-semibold",
    },
    critical: {
        badge: "bg-red-200 dark:bg-red-900/80 border border-red-300 dark:border-red-800",
        dot: "bg-red-600 dark:bg-red-400",
        text: "text-red-900 dark:text-red-100 font-semibold",
    },
};

// Avatar color palette (keep in sync with other views)
const AGENT_AVATAR_COLORS = [
    "bg-blue-500 dark:bg-blue-400 text-white",
    "bg-orange-500 dark:bg-orange-400 text-white",
    "bg-green-500 dark:bg-green-400 text-white",
    "bg-teal-500 dark:bg-teal-400 text-white",
    "bg-[#fd0d7f] dark:bg-[#fd0d7f] text-white",
    "bg-yellow-500 dark:bg-yellow-400 text-white",
    "bg-purple-500 dark:bg-purple-400 text-white",
    "bg-red-500 dark:bg-red-400 text-white",
    "bg-cyan-500 dark:bg-cyan-400 text-white",
    "bg-lime-500 dark:bg-lime-400 text-white",
];
function getAgentAvatarColor(name: string | undefined) {
    if (!name) return AGENT_AVATAR_COLORS[0];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return AGENT_AVATAR_COLORS[Math.abs(hash) % AGENT_AVATAR_COLORS.length];
}

interface StackViewProps {
    tickets?: TicketRow[];
    loading?: boolean;
    error?: string | null;
    currentPage?: number;
    totalPages?: number;
    totalCount?: number;
    pageSize?: number;
    onPageChange?: (page: number) => void;
    isCustomerTrialExpired?: boolean;
    onTicketDeleted?: () => void;
}

export default function StackView({
    tickets = [],
    loading = false,
    error = null,
    currentPage = 1,
    totalPages = 1,
    totalCount = 0,
    pageSize = 20,
    onPageChange,
    isCustomerTrialExpired = false,
    onTicketDeleted,
}: StackViewProps) {
    const userRole = getUserRole();

    const goToTicketDetails = useGoToTicketDetails();

    return (
        <div className="w-full space-y-4">
            {/* Error display */}
            {error && (
                <Card>
                    <CardContent className="flex items-center justify-center h-48">
                        <p className="text-destructive font-medium text-center">
                            {error || "Failed to load tickets"}
                        </p>
                    </CardContent>
                </Card>
            )}
            {/* Stack list */}
            <div className="flex flex-col gap-3">
                {loading
                    ? Array.from({ length: Math.min(pageSize, 8) }).map((_, i) => (
                        <Card className="h-28 flex flex-col justify-center" key={i}>
                            <CardContent className="flex flex-row items-center gap-4 h-full p-4">
                                <Skeleton className="h-12 w-12 rounded-full" />
                                <div className="flex-1 flex flex-col gap-2">
                                    <div className="flex items-center gap-2">
                                        <Skeleton className="h-4 w-20 rounded" />
                                        <Skeleton className="h-4 w-4 rounded-full" />
                                        <Skeleton className="h-4 w-16 rounded" />
                                    </div>
                                    <Skeleton className="h-5 w-3/4 rounded" />
                                    <div className="flex items-center gap-2 text-xs">
                                        <Skeleton className="h-4 w-24 rounded" />
                                        <Skeleton className="h-4 w-20 rounded" />
                                    </div>
                                </div>
                                <div className="flex flex-col items-end gap-2 min-w-[120px]">
                                    <div className="flex gap-2">
                                        <Skeleton className="h-8 w-8 rounded-full" />
                                        <Skeleton className="h-8 w-8 rounded-full" />
                                    </div>
                                    <Skeleton className="h-3 w-20 rounded" />
                                </div>
                            </CardContent>
                        </Card>
                    ))
                    : tickets.length === 0 && !error
                        ? (
                            <div className="h-32 flex items-center justify-center text-muted-foreground">
                                No tickets found
                            </div>
                        )
                        : tickets.map((ticket) => {
                            const userRole = getUserRole();
                            const priorityStyle = PRIORITY_STYLES[(ticket.ticket_priority ?? "low").toLowerCase() as keyof typeof PRIORITY_STYLES] ?? PRIORITY_STYLES.low;
                            const agent = ticket.assign_dispatcher;
                            const agentInitial = agent?.first_name?.[0]?.toUpperCase() ?? "?";
                            const agentColor = getAgentAvatarColor(agent?.full_name || agent?.first_name || agentInitial);
                            const requesterInitial = ticket.requester_name?.split(" ").map((n) => n[0]?.toUpperCase()).join("") || "?";
                            const reportedDate = ticket.reported_date ? formatToIST(ticket.reported_date) : "-";
                            const token = getBearerToken();
                            const params = {};
                            const page = currentPage;
                            const cookies = "";
                            const goToTicketDetails = useGoToTicketDetails();
                            const { handleClick, handleKeyDown } = useCardClick(ticket, goToTicketDetails);
                            return (
                                <Card
                                    key={ticket.id}
                                    className="h-28 flex flex-col justify-center group rounded-md shadow-sm border border-border/60 bg-background/80 cursor-pointer"
                                    tabIndex={0}
                                    aria-label={`View details for ticket ${ticket.id}`}
                                    onClick={handleClick}
                                    onKeyDown={handleKeyDown}
                                >
                                    <CardContent className="flex flex-row items-center gap-4 h-full p-4 sm:p-6">
                                        {/* Left: Ticket icon avatar */}
                                        <div className="flex items-center justify-center h-12 w-12 rounded-full bg-primary/10 text-primary">
                                            <Ticket className="w-6 h-6" />
                                        </div>
                                        {/* Center: Main info */}
                                        <div className="flex-1 flex flex-col justify-center min-w-0">
                                            {/* Top row: Ticket ID | separator | Priority */}
                                            <div className="flex items-center gap-2 min-w-0">
                                                <span className="text-muted-foreground font-extrabold text-sm truncate">#{getTicketDisplayId(ticket)}</span>
                                                <span className="w-1 h-1 rounded-full bg-muted mx-1" />
                                                <span className="capitalize px-2 py-1 rounded text-xs font-semibold bg-gray-100 dark:bg-gray-800">
                                                    {ticket.ticket_status ?? "NA"}
                                                </span>
                                                <span className="w-1 h-1 rounded-full bg-muted mx-1" />
                                                <span className={`inline-flex items-center gap-2 px-2 py-0.5 rounded-sm text-xs ${priorityStyle.badge} ${priorityStyle.text}`}>
                                                    <span className={`w-2 h-2 rounded-full ${priorityStyle.dot}`} />
                                                    {ticket.ticket_priority?.charAt(0).toUpperCase() + ticket.ticket_priority?.slice(1)}
                                                </span>
                                            </div>
                                            {/* Subject */}
                                            <TooltipProvider delayDuration={300}>
                                                <Tooltip>
                                                    <TooltipTrigger asChild>
                                                        <div className="text-base font-medium truncate mt-1 mb-1 cursor-default max-w-[720px]">
                                                            {ticket.name}
                                                        </div>
                                                    </TooltipTrigger>
                                                    <TooltipContent side="top" align="start" className="max-w-[420px]">
                                                        {ticket.name}
                                                    </TooltipContent>
                                                </Tooltip>
                                            </TooltipProvider>
                                            {/* Reported on and location */}
                                            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                                <span>
                                                    Reported on <span className="text-primary font-medium">{reportedDate}</span>
                                                </span>
                                            </div>
                                        </div>
                                        {/* Right: Agent and Requester avatars (mobile responsive, spaced, shifted left) */}
                                        <div className="flex flex-col justify-center w-[160px] shrink-0">
                                            <div className="flex flex-row gap-6 justify-start">
                                                {/* Agent avatar */}
                                                <div className="flex flex-col items-center min-w-0 w-25">
                                                    <Avatar className="h-8 w-8">
                                                        <AvatarFallback className={`text-xs ${agentColor}`}>{agentInitial}</AvatarFallback>
                                                    </Avatar>
                                                    <span className=" text-xs font-semibold mt-1 text-center">{agent?.full_name || <span className="italic text-muted-foreground">Unassigned</span>}</span>
                                                    <span className="text-[10px] text-muted-foreground text-center">Agent</span>
                                                </div>
                                                {/* Requester avatar */}
                                                <div className="flex flex-col items-center min-w-0 w-25">
                                                    <Avatar className="h-8 w-8 bg-muted-foreground/20 text-muted-foreground">
                                                        <AvatarFallback className="text-xs">{requesterInitial}</AvatarFallback>
                                                    </Avatar>
                                                    <span className="text-xs font-semibold mt-1 text-center">{getRequesterDisplay(ticket, userRole)}</span>
                                                    <span className="text-[10px] text-muted-foreground text-center">Requester</span>
                                                </div>
                                            </div>
                                        </div>
                                        {/* Ticket Actions Icons */}
                                        <div className="flex items-center justify-end w-10 shrink-0">
                                            <TicketActionsIcons ticket={ticket} meta={{
                                                deleteTicket,
                                                token,
                                                params,
                                                page,
                                                cookies,
                                                onTicketDeleted,
                                                goToTicketDetails: (id: string | number) => goToTicketDetails(id)
                                            }} />
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })}
            </div>
        </div >
    );
}
