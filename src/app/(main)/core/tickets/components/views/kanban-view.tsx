"use client";

import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { useEffect, useState } from "react";
import { getTicketDisplayId, getRequesterDisplay, getUserRole } from "../../lib/ticket-utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin } from "lucide-react";
import { formatToIST } from "@/lib/utils";
import { TicketsTablePagination } from "../tickets-table-pagination";
import { type TicketRow } from "../columns";
import { Button } from "@/components/ui/button";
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
const STATUS_MAP = {
    // INPROGRESS: "In Progress",
    // CANCELLED: "Cancelled",
    // CLOSURE: "Closure",
    OPEN: "Open",
    PENDING: "Pending",

    CLOSED: "Closed",
    RESOLVED: "Resolved",
    REOPEN: "Reopen",

    // CRITICAL: "Critical",
    // WAITING_ON_THIRD_PARTY: "Waiting on Third Party",
    // WAITING_ON_CUSTOMER: "Waiting on Customer",
    // ACCEPTED_BY_TECHNICIAN: "Accepted by Technician",
    // REJECTED_BY_TECHNICIAN: "Rejected by Technician",
    // REASSIGNMENT: "Reassignment",
    // RESCHEDULE: "Reschedule",
} as const;

type TicketStatus = keyof typeof STATUS_MAP;

interface Ticket {
    id: number;
    name: string;
    description?: string;
    ticket_status: string; // e.g. "Open", "Closed"
    ticket_priority?: string;
    requester_name?: string;
    assign_dispatcher?: any;
    visit_details?: any[];
}

interface KanbanViewProps {
    tickets: Ticket[];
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
    loading,
    error,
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

    // group tickets by backend ticket_status (case-insensitive)
    useEffect(() => {
        console.log("TicketsData:", tickets[0].ticket_status)
        const grouped: Record<TicketStatus, Ticket[]> = Object.keys(STATUS_MAP).reduce((acc, key) => {
            acc[key as TicketStatus] = [];
            return acc;
        }, {} as Record<TicketStatus, Ticket[]>);

        for (const t of tickets) {
            const statusKey = Object.keys(STATUS_MAP).find(
                (s) => s.toLowerCase() === t.ticket_status.toLowerCase().replace(/\s+/g, "_")
            ) as TicketStatus | undefined;

            if (statusKey) grouped[statusKey].push(t);
            else grouped.OPEN.push(t); // default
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
            setBoardData({
                ...boardData,
                [sourceId]: sourceCol,
                [destId]: destCol,
            });
        }
    };

    if (loading) return <div className="text-center py-8">Loading tickets...</div>;
    if (error) return <div className="text-red-500 text-center">{error}</div>;
    if (isCustomerTrialExpired)
        return <div className="text-center text-gray-500 py-8">Trial expired. Upgrade to access the Kanban view.</div>;

    // 🎨 Define colors per status
    const statusColors: Partial<Record<TicketStatus, string>> = {
        //      CLOSED: "Closed",
        // REOPEN: "Reopen",
        // PENDING: "Pending",
        // RESOLVED: "Resolved",
        // // CRITICAL: "Critical",
        // OPEN: "Open",
        OPEN: "bg-gray-200",
        RESOLVED: "bg-gray-100",
        REOPEN: "bg-gray-200",
        CLOSED: "bg-gray-200",
        // CLOSED: "bg-gray-200",
        PENDING: "bg-gray-100",
    };

    // 🧱 Ticket Card UI
    // 🧱 Ticket Card UI
    const renderTicketCard = (ticket: Ticket) => {
        const userRole = getUserRole();
        const priorityStyle = PRIORITY_STYLES[(ticket.ticket_priority ?? "low").toLowerCase() as keyof typeof PRIORITY_STYLES] ?? PRIORITY_STYLES.low;
        const agent = ticket.visit_details?.[0]?.assigned_user;
        const agentInitial = agent?.first_name?.[0]?.toUpperCase() ?? "?";
        const agentColor = getAgentAvatarColor(agent?.full_name || agent?.first_name || agentInitial);
        const requesterInitial = ticket.requester_name?.split(" ").map((n) => n[0]?.toUpperCase()).join("") || "?";
        const reportedDate = ticket.reported_date ? formatToIST(ticket.reported_date) : "-";
        const city = ticket.location_address?.city || "";
        const state = ticket.location_address?.state || "";
        const cityState = city && state ? `${city}, ${state}` : city || state || "-";
        return (
            <Card key={ticket.id} className="mb-3 hover:shadow-md transition-shadow group rounded-md py-1">
                <CardContent className="flex flex-col p-4 space-y-3">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <span className="text-muted-foreground font-extrabold text-sm">#{getTicketDisplayId(ticket)}</span>
                        <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-sm text-xs whitespace-nowrap ${priorityStyle.badge} ${priorityStyle.text}`}>
                            <span className={`w-2 h-2 rounded-full ${priorityStyle.dot}`} />
                            {ticket.ticket_priority?.charAt(0).toUpperCase() + ticket.ticket_priority?.slice(1)}
                        </span>
                    </div>
                    {/* Subject row */}
                    <div className="text-sm font-medium whitespace-normal break-words">
                        {ticket.name}
                    </div>
                    {/* Reported date and location row */}
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>
                            Reported on
                            <span className="text-primary font-medium"> {reportedDate}</span>
                        </span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin size={14} className="text-primary/70 flex-shrink-0" />
                        <span className="truncate" title={cityState}>{cityState}</span>
                    </div>
                    {/* Agent & Requester row */}
                    <div className="flex flex-col gap-2 pt-1">
                        {/* Agent */}
                        <div className="flex items-center gap-2 min-w-0">
                            <div className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${agentColor}`}>{agentInitial}</div>
                            <div className="flex flex-col min-w-0 flex-1">
                                {agent?.full_name ? (<span className="truncate font-semibold text-xs">{agent?.full_name}</span>
                                ) : <span className="text-primary hover:underline text-xs">
                                    + Assign
                                </span>}
                                {agent?.full_name ? (
                                    <>
                                        <span></span>
                                        <span className="text-[10px] text-muted-foreground ml-1">Agent</span>
                                    </>
                                ) : (null)}
                            </div>
                        </div>

                        {/* Requester */}
                        {getRequesterDisplay(ticket, userRole) && (
                            <div className="flex items-center gap-2 min-w-0">
                                <div className="h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold bg-muted-foreground/20 text-muted-foreground flex-shrink-0">
                                    {ticket.requester_name?.split(" ").map((n) => n[0]?.toUpperCase()).join("") || "?"}
                                </div>
                                <div className="flex flex-col min-w-0 flex-1">
                                    <span className="truncate font-semibold text-xs">{getRequesterDisplay(ticket, userRole)}</span>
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
        <div className="p-4">
            <DragDropContext onDragEnd={onDragEnd}>
                <div className="flex gap-4 overflow-x-auto pb-4">
                    {(Object.entries(boardData) as [TicketStatus, Ticket[]][]).map(([statusKey, tasks]) => (
                        <Droppable droppableId={statusKey} key={statusKey}>
                            {(provided) => (
                                <div
                                    {...provided.droppableProps}
                                    ref={provided.innerRef}
                                    className={`rounded-lg p-4 min-w-[280px] shadow-sm ${statusColors[statusKey] || "bg-gray-50"}`}
                                >
                                    <h2 className="text-lg font-semibold mb-3">{STATUS_MAP[statusKey]}</h2>
                                    {tasks.map((task, index) => (
                                        <Draggable key={task.id.toString()} draggableId={task.id.toString()} index={index}>
                                            {(provided) => (
                                                <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps}>
                                                    {renderTicketCard(task)}
                                                </div>
                                            )}
                                        </Draggable>
                                    ))}
                                    {provided.placeholder}
                                </div>
                            )}
                        </Droppable>
                    ))}
                </div>
            </DragDropContext>
            {totalCount > 0 && (
                <TicketsTablePagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    totalCount={totalCount}
                    pageSize={pageSize}
                    onPageChange={onPageChange}
                />
            )}
        </div>
    );
}