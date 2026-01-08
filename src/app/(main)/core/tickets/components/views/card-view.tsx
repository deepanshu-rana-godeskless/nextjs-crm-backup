"use client";

import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatToIST, getBearerToken } from "@/lib/utils";
import { TicketFooterPagination } from "../containers/ticket-footer-pagination";
import type { TicketRow } from "../../types/ticket";
import {
    getTicketDisplayId,
    getRequesterDisplay,
    getUserRole,
    TicketActionsIcons,
} from "../../lib/ticket-utils";
import { deleteTicket, getAllTicketsList } from "../../services";
import { Separator } from "@/components/ui/separator";
import { useGoToTicketDetails } from "../../lib/ticket-utils";

/* -------------------------------------------------------------------------- */
/*                               CONSTANTS                                     */
/* -------------------------------------------------------------------------- */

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

/* -------------------------------------------------------------------------- */
/*                          PURE UTILITY FUNCTIONS                             */
/* -------------------------------------------------------------------------- */

function getAgentAvatarColor(name: string | undefined) {
    if (!name) return AGENT_AVATAR_COLORS[0];

    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }

    return AGENT_AVATAR_COLORS[Math.abs(hash) % AGENT_AVATAR_COLORS.length];
}

/* -------------------------------------------------------------------------- */
/*                           TICKET CARD COMPONENT                             */
/* -------------------------------------------------------------------------- */

const TicketCard = React.memo(function TicketCard({
    ticket,
    token,
    params,
    page,
    cookies,
    onTicketDeleted,
}: {
    ticket: TicketRow;
    token: string;
    params: any;
    page: number;
    cookies: string;
    onTicketDeleted: (updated: any) => void;
}) {
    /* ---------------------------------------------------------------------- */
    /*                            HOOKS AT TOP                                */
    /* ---------------------------------------------------------------------- */

    const goToTicketDetails = useGoToTicketDetails();
    const userRole = getUserRole();

    /* ---------------------------------------------------------------------- */
    /*                            MEMOIZED VALUES                             */
    /* ---------------------------------------------------------------------- */

    const priorityStyle = React.useMemo(() => {
        return (
            PRIORITY_STYLES[
            (ticket.ticket_priority ?? "low").toLowerCase() as keyof typeof PRIORITY_STYLES
            ] ?? PRIORITY_STYLES.low
        );
    }, [ticket.ticket_priority]);

    const agent = ticket.assign_dispatcher;
    const agentInitial = agent?.first_name?.[0]?.toUpperCase() ?? "?";
    const agentColor = getAgentAvatarColor(agent?.full_name || agent?.first_name || agentInitial);

    const reportedDate = React.useMemo(
        () => (ticket.reported_date ? formatToIST(ticket.reported_date) : "-"),
        [ticket.reported_date]
    );

    /* ---------------------------------------------------------------------- */
    /*                               RENDER                                   */
    /* ---------------------------------------------------------------------- */

    return (
        <Card
            key={ticket.id}
            className="h-72 py-0 flex flex-col justify-between hover:shadow-md transition-shadow group rounded-md cursor-pointer"
            tabIndex={0}
            aria-label={`View details for ticket ${ticket.id}`}
            onClick={() => goToTicketDetails(ticket.id)}
            onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    goToTicketDetails(ticket.id);
                }
            }}
        >
            <CardContent className="flex flex-col h-full p-4">
                {/* Header */}
                <div className="flex items-center justify-between font-semibold mb-1 w-full">
                    <span className="text-muted-foreground font-extrabold">
                        #{getTicketDisplayId(ticket)}
                    </span>
                    <span
                        className={`inline-flex items-center gap-2 px-3 py-1 rounded-sm text-xs ${priorityStyle.badge} ${priorityStyle.text}`}
                    >
                        <span className={`w-2 h-2 rounded-full ${priorityStyle.dot}`} />
                        {ticket.ticket_priority?.[0]?.toUpperCase() +
                            ticket.ticket_priority?.slice(1)}
                    </span>
                </div>

                {/* Subject */}
                <div className="text-base font-normal mt-4 truncate" title={ticket.name}>
                    {ticket.name}
                </div>

                {/* Reported */}
                <div className="flex items-center gap-2 text-xs text-muted-foreground mt-4">
                    <span>
                        Reported on{" "}
                        <span className="text-primary font-medium">{reportedDate}</span>
                    </span>
                </div>

                {/* Status */}
                <div className="flex items-center gap-2 text-xs text-foreground mt-4">
                    <span className="text-muted-foreground">Status:</span>
                    <span className="capitalize px-2 py-1 rounded text-xs font-semibold bg-gray-100 dark:bg-gray-800">
                        {ticket.ticket_status ?? "NA"}
                    </span>
                </div>

                {/* Agent & Requester */}
                <div className="flex items-center justify-between mt-auto pt-2 gap-2">
                    {/* Agent */}
                    <div className="flex items-center gap-2 min-w-2">
                        <div
                            className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold ${agentColor}`}
                        >
                            {agentInitial}
                        </div>
                        <div className="flex flex-col min-w-0">
                            <span className="truncate font-semibold text-sm">
                                {agent?.full_name || (
                                    <span className="italic text-muted-foreground">Unassigned</span>
                                )}
                            </span>
                            <span className="text-xs text-muted-foreground">Agent</span>
                        </div>
                    </div>

                    {/* Requester */}
                    {getRequesterDisplay(ticket, userRole) && (
                        <div className="flex items-center gap-2 min-w-0">
                            <div className="h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold bg-muted-foreground/20 text-muted-foreground">
                                {ticket.requester_name
                                    ?.split(" ")
                                    .map((n) => n[0]?.toUpperCase())
                                    .join("") || "?"}
                            </div>

                            <div className="flex flex-col min-w-0">
                                <span className="truncate font-semibold text-sm">
                                    {getRequesterDisplay(ticket, userRole)}
                                </span>
                                <span className="text-xs text-muted-foreground">Requester</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Separator */}
                <Separator className="mt-4" />

                {/* Ticket Actions */}
                <div className="flex justify-evenly mt-2">
                    <TicketActionsIcons
                        ticket={ticket}
                        meta={{
                            deleteTicket,
                            getAllTicketsList,
                            token,
                            params,
                            page,
                            cookies,
                            onTicketDeleted,
                            goToTicketDetails,
                        }}
                    />
                </div>

            </CardContent>
        </Card>
    );
});

/* -------------------------------------------------------------------------- */
/*                             CARD VIEW WRAPPER                               */
/* -------------------------------------------------------------------------- */

interface CardViewProps {
    tickets?: TicketRow[];
    loading?: boolean;
    error?: string | null;
    currentPage?: number;
    totalPages?: number;
    totalCount?: number;
    pageSize?: number;
    onPageChange?: (page: number) => void;
    isCustomerTrialExpired?: boolean;
    params?: any;
    cookies?: string;
}

export default function CardView({
    tickets = [],
    loading = false,
    error = null,
    currentPage = 1,
    totalPages = 1,
    totalCount = 0,
    pageSize = 20,
    onPageChange,
    isCustomerTrialExpired = false,
    params = {},
    cookies = "",
}: CardViewProps) {
    /* ---------------------------------------------------------------------- */
    /*                                    HOOKS                               */
    /* ---------------------------------------------------------------------- */

    const token = getBearerToken();

    /* ---------------------------------------------------------------------- */
    /*                                  RENDER                                */
    /* ---------------------------------------------------------------------- */

    return (
        <div className="w-full space-y-4">
            {/* ERROR */}
            {error && (
                <Card>
                    <CardContent className="flex items-center justify-center h-48">
                        <p className="text-destructive font-medium text-center">
                            {error || "Failed to load tickets"}
                        </p>
                    </CardContent>
                </Card>
            )}

            {/* GRID */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {/* SKELETON */}
                {loading &&
                    Array.from({ length: Math.min(pageSize, 12) }).map((_, i) => (
                        <Card
                            className="h-60 py-2 flex flex-col justify-between group rounded-md"
                            key={i}
                        >
                            <CardContent className="flex flex-col h-full p-4">
                                <div className="flex items-center justify-between mb-1">
                                    <Skeleton className="h-4 w-12" />
                                    <div className="flex items-center gap-2">
                                        <Skeleton className="w-2 h-2 rounded-full" />
                                        <Skeleton className="h-4 w-16" />
                                    </div>
                                </div>

                                <Skeleton className="h-5 w-3/4 mt-4" />

                                <Skeleton className="h-4 w-28 mt-4" />

                                <div className="flex justify-between mt-auto pt-2">
                                    <div className="flex items-center gap-2">
                                        <Skeleton className="h-8 w-8 rounded-full" />
                                        <div className="flex flex-col">
                                            <Skeleton className="h-4 w-20 mb-1" />
                                            <Skeleton className="h-3 w-12" />
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Skeleton className="h-8 w-8 rounded-full" />
                                        <div className="flex flex-col">
                                            <Skeleton className="h-4 w-20 mb-1" />
                                            <Skeleton className="h-3 w-12" />
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}

                {/* EMPTY */}
                {!loading && tickets.length === 0 && !error && (
                    <div className="col-span-full h-48 flex items-center justify-center text-muted-foreground">
                        No tickets found
                    </div>
                )}

                {/* TICKETS */}
                {!loading &&
                    tickets.map((ticket) => (
                        <TicketCard
                            key={ticket.id}
                            ticket={ticket}
                            token={token}
                            params={params}
                            page={currentPage}
                            cookies={cookies}
                            onTicketDeleted={() => { }}
                        />
                    ))}
            </div>
        </div>
    );
}
