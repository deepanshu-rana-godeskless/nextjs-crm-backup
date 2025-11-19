"use client";

import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd";
import { useEffect, useState } from "react";
import { getTicketDisplayId, getRequesterDisplay, getUserRole } from "../../lib/ticket-utils";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Eye } from "lucide-react";
import { formatToIST } from "@/lib/utils";
import { TicketFooterPagination } from "../containers/ticket-footer-pagination";
import type { TicketRow } from "../../types/ticket";
import { cn } from "@/lib/utils"; // for merging Tailwind classes safely
import { Skeleton } from "@/components/ui/skeleton";
import { TicketDetailsDialog } from "../containers/ticket-details-dialog";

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

    useEffect(() => {
        const savedBoard = sessionStorage.getItem("kanban-board");
        if (savedBoard) {
            try {
                const parsed = JSON.parse(savedBoard);
                setBoardData(parsed);
            } catch (err) {
                console.error("Failed to parse session board data:", err);
            }
        }
    }, []);
    useEffect(() => {
        // Only save if boardData actually has content
        if (Object.values(boardData).some((col) => col.length > 0)) {
            sessionStorage.setItem("kanban-board", JSON.stringify(boardData));
        }
    }, [boardData]);


    const onDragEnd = (result: DropResult) => {
        const { source, destination } = result;
        if (!destination) return;

        const sourceId = source.droppableId as TicketStatus;
        const destId = destination.droppableId as TicketStatus;

        // ❌ Prevent moving to another column
        if (sourceId !== destId) return;

        // ✅ Reorder within same column
        const updatedColumn = Array.from(boardData[sourceId]);
        const [movedItem] = updatedColumn.splice(source.index, 1);
        updatedColumn.splice(destination.index, 0, movedItem);

        const updatedBoard = {
            ...boardData,
            [sourceId]: updatedColumn,
        };

        setBoardData(updatedBoard);
        // 🔁 Save instantly (optional redundancy, but ensures snappy UX)
        sessionStorage.setItem("kanban-board", JSON.stringify(updatedBoard));
    };

    const columns = Array.from({ length: 5 })
    if (loading) return <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 w-full overflow-x-auto">
        {columns.map((_, colIndex) => {
            // Random number of cards between 1 and 3 for this column
            const cards = Array.from({ length: Math.floor(Math.random() * 3) + 1 })

            return (
                <div
                    key={colIndex}
                    className="flex flex-col gap-4 min-w-[250px] bg-muted/30 p-3 rounded-xl border border-border shadow-sm"

                >
                    {/* Column Header */}
                    <div className="flex items-center justify-between mb-2">
                        <Skeleton className="h-5 w-24 rounded" />
                        <Skeleton className="h-5 w-5 rounded-full" />
                    </div>

                    {/* Cards */}
                    {cards.map((_, cardIndex) => (
                        <Card
                            key={cardIndex}
                            className="h-52 py-2 flex flex-col justify-between group rounded-md"
                        >
                            <CardContent className="flex flex-col h-full p-4">
                                {/* Header */}
                                <div className="flex flex-col gap-2">
                                    <Skeleton className="h-4 w-12 rounded" />
                                    <Skeleton className="h-4 w-3/4 rounded" />
                                </div>

                                {/* Title */}
                                <div className="flex items-center gap-2 text-xl mt-2">
                                    <Skeleton className="h-4 w-full rounded" />
                                </div>
                                {/* Meta rows */}
                                <div className="flex items-center gap-2 text-xs mt-2">
                                    <Skeleton className="h-4 w-4 rounded-full" />
                                    <Skeleton className="h-4 w-20 rounded" />
                                </div>

                                {/* Footer with avatars */}
                                <div className="flex flex-col  mt-auto pt-2 gap-2">
                                    <div className="flex items-center gap-2">
                                        <Skeleton className="h-8 w-8 rounded-full" />
                                        <div className="flex flex-col">
                                            <Skeleton className="h-4 w-30 mb-1 rounded" />
                                            <Skeleton className="h-3 w-12 rounded" />
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Skeleton className="h-8 w-8 rounded-full" />
                                        <div className="flex flex-col">
                                            <Skeleton className="h-4 w-20 mb-1 rounded" />
                                            <Skeleton className="h-3 w-12 rounded" />
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )
        })}
    </div>;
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
        const [detailsOpen, setDetailsOpen] = useState(false);
        const [token, setToken] = useState("");

        const handleViewDetails = () => {
            // Read token from cookies
            const match = document.cookie.match(/(?:^|; )access_token=([^;]*)/);
            const tokenValue = match ? decodeURIComponent(match[1]) : "";
            if (!tokenValue) {
                console.error(`[TicketDetailsDialog] KanbanView: Missing access token for ticket ${ticket.id}`);
            } else {
                console.log(`[TicketDetailsDialog] KanbanView access token for ticket ${ticket.id} :`, tokenValue);
            }
            setToken(tokenValue);
            setDetailsOpen(true);
        };

        return (
            <Card key={ticket.id} className="mb-3 hover:shadow-md rounded-lg transition-shadow py-1">
                <CardContent className="flex flex-col gap-3 p-4">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <span className="text-muted-foreground font-semibold text-sm">
                            #{getTicketDisplayId(ticket)}
                        </span>
                    </div>

                    {/* Title */}
                    <div className="text-sm font-medium whitespace-pre-wrap break-words leading-snug">
                        {ticket.name}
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
                            <Droppable droppableId={statusKey} key={statusKey}>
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


        </div>


    );
}

