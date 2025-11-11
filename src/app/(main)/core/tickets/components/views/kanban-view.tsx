"use client";

import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { useEffect, useState } from "react";
import { getTicketDisplayId, getRequesterDisplay, getUserRole } from "../../lib/ticket-utils";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin } from "lucide-react";
import { formatToIST } from "@/lib/utils";
import { TicketsTablePagination } from "../tickets-table-pagination";
import { cn } from "@/lib/utils"; // for merging Tailwind classes safely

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

const AGENT_AVATAR_COLORS = [
    "bg-blue-500 text-white",
    "bg-orange-500 text-white",
    "bg-green-500 text-white",
    "bg-teal-500 text-white",
    "bg-pink-500 text-white",
    "bg-yellow-500 text-white",
    "bg-purple-500 text-white",
    "bg-red-500 text-white",
    "bg-cyan-500 text-white",
    "bg-lime-500 text-white",
];

function getAgentAvatarColor(name: string | undefined) {
    if (!name) return AGENT_AVATAR_COLORS[0];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
    return AGENT_AVATAR_COLORS[Math.abs(hash) % AGENT_AVATAR_COLORS.length];
}

const STATUS_MAP = {
    OPEN: "Open",
    PENDING: "Pending",
    CLOSED: "Closed",
    RESOLVED: "Resolved",
    REOPEN: "Reopen",
} as const;

type TicketStatus = keyof typeof STATUS_MAP;

interface Ticket {
    id: number;
    name: string;
    ticket_status: string;
    ticket_priority?: string;
    requester_name?: string;
    visit_details?: any[];
    location_address?: { city?: string; state?: string };
    reported_date?: string;
}

interface KanbanViewProps {
    tickets: Ticket[];
// Kanban/board view for tickets
import type { TicketRow } from "../../types/ticket";

interface KanbanViewProps {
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

export default function KanbanView({
    tickets = [],
    loading = false,
    error = null,
    currentPage = 1,
    totalPages = 1,
    totalCount = 0,
    pageSize = 20,
    onPageChange,
    isCustomerTrialExpired,
}: KanbanViewProps) {
    const userRole = getUserRole();

    const [boardData, setBoardData] = useState<Record<TicketStatus, Ticket[]>>(
        Object.keys(STATUS_MAP).reduce((acc, key) => {
            acc[key as TicketStatus] = [];
            return acc;
        }, {} as Record<TicketStatus, Ticket[]>)
    );

    useEffect(() => {
        const grouped: Record<TicketStatus, Ticket[]> = Object.keys(STATUS_MAP).reduce((acc, key) => {
            acc[key as TicketStatus] = [];
            return acc;
        }, {} as Record<TicketStatus, Ticket[]>);

        for (const t of tickets) {
            const statusKey = (Object.keys(STATUS_MAP) as TicketStatus[]).find(
                (s) => s.toLowerCase() === t.ticket_status.toLowerCase().replace(/\s+/g, "_")
            );
            if (statusKey) grouped[statusKey].push(t);
            else grouped.OPEN.push(t);
        }

        setBoardData(grouped);
    }, [tickets]);

    const onDragEnd = (result: DropResult) => {
        const { source, destination } = result;
        if (!destination) return;

        const sourceId = source.droppableId as TicketStatus;
        const destId = destination.droppableId as TicketStatus;
        const sourceCol = [...boardData[sourceId]];
        const destCol = [...boardData[destId]];
        const [movedItem] = sourceCol.splice(source.index, 1);

        if (sourceId === destId) {
            sourceCol.splice(destination.index, 0, movedItem);
            setBoardData({ ...boardData, [sourceId]: sourceCol });
        } else {
            movedItem.ticket_status = STATUS_MAP[destId];
            destCol.splice(destination.index, 0, movedItem);
            setBoardData({ ...boardData, [sourceId]: sourceCol, [destId]: destCol });
        }
    };

    if (loading) return <div className="text-center py-8">Loading tickets...</div>;
    if (error) return <div className="text-red-500 text-center">{error}</div>;
    if (isCustomerTrialExpired)
        return <div className="text-center text-gray-500 py-8">Trial expired. Upgrade to access the Kanban view.</div>;

    // 🎨 UI theme for each column
    const statusColors: Partial<Record<TicketStatus, string>> = {
        OPEN: "bg-gray-50 dark:bg-gray-900/50",
        PENDING: "bg-yellow-50 dark:bg-yellow-900/30",
        CLOSED: "bg-gray-100 dark:bg-gray-800",
        RESOLVED: "bg-green-50 dark:bg-green-900/30",
        REOPEN: "bg-blue-50 dark:bg-blue-900/30",
    };

    const renderTicketCard = (ticket: Ticket) => {
        const priorityStyle =
            PRIORITY_STYLES[(ticket.ticket_priority ?? "low").toLowerCase() as keyof typeof PRIORITY_STYLES] ??
            PRIORITY_STYLES.low;
        const agent = ticket.visit_details?.[0]?.assigned_user;
        const agentInitial = agent?.first_name?.[0]?.toUpperCase() ?? "?";
        const agentColor = getAgentAvatarColor(agent?.full_name || agent?.first_name || agentInitial);
        const requesterDisplay = getRequesterDisplay(ticket, userRole);
        const reportedDate = ticket.reported_date ? formatToIST(ticket.reported_date) : "-";
        const city = ticket.location_address?.city || "";
        const state = ticket.location_address?.state || "";
        const cityState = city && state ? `${city}, ${state}` : city || state || "-";

        return (
            <Card key={ticket.id} className="mb-3 hover:shadow-md rounded-lg transition-shadow py-1">
                <CardContent className="flex flex-col gap-3 p-4">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <span className="text-muted-foreground font-semibold text-sm">
                            #{getTicketDisplayId(ticket)}
                        </span>
                        <span className={cn("inline-flex items-center gap-1.5 px-2 py-1 rounded-sm text-xs", priorityStyle.badge, priorityStyle.text)}>
                            <span className={cn("w-2 h-2 rounded-full", priorityStyle.dot)} />
                            {ticket.ticket_priority?.charAt(0).toUpperCase() + ticket.ticket_priority?.slice(1)}
                        </span>
                    </div>

                    {/* Title */}
                    <div className="text-sm font-medium whitespace-pre-wrap break-words leading-snug">
                        {ticket.name}
                    </div>

                    {/* Meta info */}
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>Reported on <span className="text-primary font-medium">{reportedDate}</span></span>
                    </div>

                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin size={14} className="text-primary/70 flex-shrink-0" />
                        <span className="truncate" title={cityState}>{cityState}</span>
                    </div>

                    {/* Footer */}
                    <div className="flex flex-col gap-2 pt-1">
                        {/* Agent */}
                        <div className="flex items-center gap-2 min-w-0">
                            <div className={cn("h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0", agentColor)}>
                                {agentInitial}
                            </div>
                            <div className="flex flex-col min-w-0 flex-1">
                                {agent?.full_name ? (
                                    <>
                                        <span className="truncate font-semibold text-xs">{agent.full_name}</span>
                                        <span className="text-[10px] text-muted-foreground">Agent</span>
                                    </>
                                ) : (
                                    <span className="text-primary hover:underline text-xs">+ Assign</span>
                                )}
                            </div>
                        </div>

                        {/* Requester */}
                        {requesterDisplay && (
                            <div className="flex items-center gap-2 min-w-0">
                                <div className="h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold bg-muted-foreground/20 text-muted-foreground flex-shrink-0">
                                    {ticket.requester_name?.split(" ").map((n) => n[0]?.toUpperCase()).join("") || "?"}
                                </div>
                                <div className="flex flex-col min-w-0 flex-1">
                                    <span className="truncate font-semibold text-xs">{requesterDisplay}</span>
                                    <span className="text-[10px] text-muted-foreground">Requester</span>
                                </div>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        );
    };

    return (
        <div className="p-2 w-full overflow-x-auto">
            <DragDropContext onDragEnd={onDragEnd}>
                <div className="w-full">
                    <div
                        className={cn(
                            "flex flex-nowrap gap-4",
                            "min-h-[calc(100vh-200px)]", // ⬅️ increased slightly for taller columns
                            "sm:grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5",
                            "transition-all duration-200 ease-in-out"
                        )}
                        style={{ alignItems: "stretch" }} // ⬅️ ensures equal height for all columns
                    >
                        {(Object.entries(boardData) as [TicketStatus, Ticket[]][]).map(([statusKey, tasks]) => (
                            <Droppable droppableId={statusKey} key={statusKey} isDropDisabled>
                                {(provided) => (
                                    <div
                                        {...provided.droppableProps}
                                        ref={provided.innerRef}
                                        className={cn(
                                            "flex flex-col rounded-lg border shadow-sm bg-card",
                                            "min-w-[280px] sm:min-w-0",
                                            "h-full", // ⬅️ ensures column fills full height of parent
                                            "transition-all duration-200 ease-in-out"
                                        )}
                                        style={{
                                            background: statusColors[statusKey] || "var(--background)",
                                        }}
                                    >
                                        {/* Column header */}
                                        <div className="flex items-center justify-between px-4 py-3 border-b bg-muted/40 rounded-t-lg">
                                            <h2 className="text-sm font-semibold text-foreground">
                                                {STATUS_MAP[statusKey]}
                                            </h2>
                                            <span className="text-xs font-medium text-muted-foreground">
                                                {tasks.length}
                                            </span>
                                        </div>

                                        {/* Scrollable ticket area */}
                                        <div
                                            className="flex-1 overflow-y-auto px-3 py-3 space-y-3
                    scrollbar-thin scrollbar-thumb-muted-foreground/30 scrollbar-track-transparent"
                                        >
                                            {tasks.length > 0 ? (
                                                tasks.map((task, index) => (
                                                    <Draggable key={task.id.toString()} draggableId={task.id.toString()} index={index}>
                                                        {(provided) => (
                                                            <div
                                                                ref={provided.innerRef}
                                                                {...provided.draggableProps}
                                                                {...provided.dragHandleProps}
                                                            >
                                                                {renderTicketCard(task)}
                                                            </div>
                                                        )}
                                                    </Draggable>
                                                ))
                                            ) : (
                                                <div className="text-sm text-muted-foreground italic text-center py-6">
                                                    No tickets
                                                </div>
                                            )}
                                            {provided.placeholder}
                                        </div>
                                    </div>
                                )}
                            </Droppable>
                        ))}
                    </div>
                </div>
            </DragDropContext>

            {totalCount > 0 && (
                <div className="mt-6">
                    <TicketsTablePagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        totalCount={totalCount}
                        pageSize={pageSize}
                        onPageChange={onPageChange}
                    />
                </div>
            )}
        </div>


    isCustomerTrialExpired = false,
}: KanbanViewProps) {
    return (
        <div className="w-full space-y-4">
            {/* Error UI consistent with layout */}
            {error && (
                <div className="text-destructive font-medium text-center py-8">
                    {error || "Failed to load tickets"}
                </div>
            )}
            {/* Kanban/Board placeholder */}
            <div className="h-48 flex items-center justify-center text-muted-foreground">
                Kanban/Board View goes here
            </div>
            {/* Pagination always visible when data exists */}
            {totalCount > 0 && onPageChange && (
                <div className="flex justify-center mt-4">
                    {/* Placeholder for pagination controls */}
                    <span>Page {currentPage} of {totalPages}</span>
                </div>
            )}
        </div>
    );
}
