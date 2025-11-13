"use client";
import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin } from "lucide-react";
import { formatToIST } from "@/lib/utils";
import { TicketFooterPagination } from "../containers/ticket-footer-pagination";
import type { TicketRow } from "../../types/ticket";
import { getTicketDisplayId, getRequesterDisplay, getUserRole } from "../../lib/ticket-utils";

// Avatar Color Palette — constant outside render 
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

// Priority Styles constant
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

// Hash function to pick a color based on agent name/initial — pure function
function getAgentAvatarColor(name: string | undefined) {
    if (!name) return AGENT_AVATAR_COLORS[0];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return AGENT_AVATAR_COLORS[Math.abs(hash) % AGENT_AVATAR_COLORS.length];
}

// Extracted and memoized TicketCard for better performance and reusability
const { useState } = React;
import { Eye } from "lucide-react";
import { TicketDetailsDialog } from "../containers/ticket-details-dialog";
const TicketCard = React.memo(function TicketCard({ ticket }: { ticket: TicketRow }) {
    const userRole = getUserRole();
    const priorityStyle = PRIORITY_STYLES[(ticket.ticket_priority ?? "low").toLowerCase() as keyof typeof PRIORITY_STYLES] ?? PRIORITY_STYLES.low;
    const agent = ticket.visit_details?.[0]?.assigned_user;
    const agentInitial = agent?.first_name?.[0]?.toUpperCase() ?? "?";
    const agentColor = getAgentAvatarColor(agent?.full_name || agent?.first_name || agentInitial);
    const reportedDate = ticket.reported_date ? formatToIST(ticket.reported_date) : "-";

    // Dialog state per card
    const [detailsOpen, setDetailsOpen] = useState(false);
    const [token, setToken] = useState("");
    const handleViewDetails = () => {
        const match = document.cookie.match(/(?:^|; )access_token=([^;]*)/);
        const tokenValue = match ? decodeURIComponent(match[1]) : "";
        if (!tokenValue) {
            console.error(`[TicketDetailsDialog] CardView: Missing access token for ticket ${ticket.id}`);
        } else {
            console.log(`[TicketDetailsDialog] CardView access token for ticket ${ticket.id} :`, tokenValue);
        }
        setToken(tokenValue);
        setDetailsOpen(true);
    };

    return (
        <Card key={ticket.id} className="h-60 py-2 flex flex-col justify-between hover:shadow-md transition-shadow group rounded-md">
            <CardContent className="flex flex-col h-full p-4">
                {/* Header */}
                <div className="flex items-center justify-between font-semibold mb-1 w-full">
                    <span className="text-muted-foreground font-extrabold">#{getTicketDisplayId(ticket)}</span>
                    <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-sm text-xs ${priorityStyle.badge} ${priorityStyle.text}`}>
                        <span className={`w-2 h-2 rounded-full ${priorityStyle.dot}`} />
                        {ticket.ticket_priority?.charAt(0).toUpperCase() + ticket.ticket_priority?.slice(1)}
                    </span>
                </div>
                {/* Subject row */}
                <div className="text-base font-normal mt-4 truncate" title={ticket.name}>
                    {ticket.name}
                </div>
                {/* Reported date and location row */}
                <div className="flex items-center gap-2 text-xs text-muted-foreground mt-4">
                    <span>
                        Reported on <span className="text-primary font-medium">{reportedDate}</span>
                    </span>
                </div>
                {/* View Details button */}
                <div className="flex justify-end mt-2">
                    <button
                        className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded bg-primary/10 text-primary hover:bg-primary/20 transition"
                        onClick={handleViewDetails}
                        aria-label="View Details"
                    >
                        <Eye className="w-4 h-4 mr-1" /> View Details
                    </button>
                    <TicketDetailsDialog
                        open={detailsOpen}
                        ticketId={ticket.id}
                        token={token}
                        onClose={() => setDetailsOpen(false)}
                    />
                </div>
                {/* Agent & Requester row */}
                <div className="flex items-center justify-between mt-auto pt-2 gap-2">
                    {/* Agent */}
                    <div className="flex items-center gap-2 min-w-2">
                        <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold ${agentColor}`}>{agentInitial}</div>
                        <div className="flex flex-col min-w-0">
                            <span className="truncate font-semibold text-sm">{agent?.full_name || <span className="italic text-muted-foreground pr-1 overflow-visible">Unassigned</span>}</span>
                            <span className="text-xs text-muted-foreground">Agent</span>
                        </div>
                    </div>
                    {/* Requester */}
                    {getRequesterDisplay(ticket, userRole) && (
                        <div className="flex items-center gap-2 min-w-0">
                            <div className="h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold bg-muted-foreground/20 text-muted-foreground">
                                {ticket.requester_name?.split(" ").map((n) => n[0]?.toUpperCase()).join("") || "?"}
                            </div>
                            <div className="flex flex-col min-w-0">
                                <span className="truncate font-semibold text-sm">{getRequesterDisplay(ticket, userRole)}</span>
                                <span className="text-xs text-muted-foreground">Requester</span>
                            </div>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
});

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
}: CardViewProps) {
    return (
        <div className="w-full space-y-4">
            {/* Error UI consistent with layout */}
            {error && (
                <Card>
                    <CardContent className="flex items-center justify-center h-48">
                        <p className="text-destructive font-medium text-center">
                            {error || "Failed to load tickets"}
                        </p>
                    </CardContent>
                </Card>
            )}
            {/* Card Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {/* Loading skeleton state — dynamic based on pageSize for better UX */}
                {loading &&
                    Array.from({ length: Math.min(pageSize, 12) }).map((_, i) => (
                        <Card className="h-60 py-2 flex flex-col justify-between group rounded-md" key={i}>
                            <CardContent className="flex flex-col h-full p-4">
                                {/* Header */}
                                <div className="flex items-center justify-between font-semibold mb-1 w-full">
                                    <Skeleton className="h-4 w-12 rounded" />
                                    <div className="inline-flex items-center gap-2">
                                        <Skeleton className="w-2 h-2 rounded-full" />
                                        <Skeleton className="h-4 w-16 rounded" />
                                    </div>
                                </div>
                                {/* Subject row */}
                                <Skeleton className="h-5 w-3/4 mt-4 rounded" />
                                {/* Reported date and location row */}
                                <div className="flex items-center gap-2 text-xs mt-4">
                                    <Skeleton className="h-4 w-28 rounded" />
                                </div>
                                <div className="flex items-center gap-2 text-xs mt-4">
                                    <Skeleton className="h-4 w-4 rounded-full" />
                                    <Skeleton className="h-4 w-20 rounded" />
                                </div>
                                {/* Agent & Requester row */}
                                <div className="flex items-center justify-between mt-auto pt-2 gap-2">
                                    {/* Agent */}
                                    <div className="flex items-center gap-2 min-w-2">
                                        <Skeleton className="h-8 w-8 rounded-full" />
                                        <div className="flex flex-col min-w-0">
                                            <Skeleton className="h-4 w-20 rounded mb-1" />
                                            <Skeleton className="h-3 w-12 rounded" />
                                        </div>
                                    </div>
                                    {/* Requester */}
                                    <div className="flex items-center gap-2 min-w-0">
                                        <Skeleton className="h-8 w-8 rounded-full" />
                                        <div className="flex flex-col min-w-0">
                                            <Skeleton className="h-4 w-20 rounded mb-1" />
                                            <Skeleton className="h-3 w-12 rounded" />
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                {/* Empty state */}
                {!loading && tickets.length === 0 && !error && (
                    <div className="col-span-full h-48 flex items-center justify-center text-muted-foreground">
                        No tickets found
                    </div>
                )}
                {/* Tickets display — using memoized TicketCard */}
                {!loading && tickets.map((ticket) => <TicketCard key={ticket.id} ticket={ticket} />)}
            </div>
        </div>
    );
}