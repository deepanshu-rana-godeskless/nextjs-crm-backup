"use client";
import * as React from "react";
import {
    DragDropContext,
    Droppable,
    Draggable,
    DropResult,
} from "@hello-pangea/dnd";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
    getTicketDisplayId,
    getRequesterDisplay,
    getUserRole,
    TicketActionsIcons,
    useGoToTicketDetails,
    useCardClick,
} from "../../lib/ticket-utils";
import { cn, formatToIST, getBearerToken } from "@/lib/utils";
import { deleteTicket, getAllTicketsList } from "../../services";
import type { TicketRow } from "../../types/ticket";
import { MapPin } from "lucide-react";
import { Separator } from "@/components/ui/separator";

/* -------------------------------------------------------------------------- */
/*                               CONSTANTS                                     */
/* -------------------------------------------------------------------------- */

const STATUS_MAP = {
    OPEN: "Open",
    PENDING: "Pending",
    CLOSED: "Closed",
    RESOLVED: "Resolved",
    REOPEN: "Reopen",
} as const;

type TicketStatus = keyof typeof STATUS_MAP;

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

function getAgentAvatarColor(name?: string) {
    if (!name) return AGENT_AVATAR_COLORS[0];

    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return AGENT_AVATAR_COLORS[Math.abs(hash) % AGENT_AVATAR_COLORS.length];
}

/* -------------------------------------------------------------------------- */
/*                               TICKET CARD                                   */
/* -------------------------------------------------------------------------- */

function KanbanTicketCard({
    ticket,
    page,
    userRole,
}: {
    ticket: TicketRow;
    page: number;
    userRole: string | undefined;
}) {
    const goToTicketDetails = useGoToTicketDetails();
    const { handleClick, handleKeyDown } = useCardClick(ticket, goToTicketDetails);

    /* ----------------------------- MEMO VALUES ------------------------------ */

    const priorityStyle = React.useMemo(() => {
        return (
            PRIORITY_STYLES[
                (ticket.ticket_priority ?? "low").toLowerCase() as keyof typeof PRIORITY_STYLES
            ] ?? PRIORITY_STYLES.low
        );
    }, [ticket.ticket_priority]);

    const agent = ticket.assign_dispatcher;

    const agentInitial = React.useMemo(
        () => agent?.first_name?.[0]?.toUpperCase() ?? "?",
        [agent?.first_name],
    );

    const agentColor = React.useMemo(
        () => getAgentAvatarColor(agent?.full_name || agent?.first_name || agentInitial),
        [agent?.full_name, agent?.first_name, agentInitial],
    );

    const requesterDisplay = React.useMemo(
        () => getRequesterDisplay(ticket, userRole),
        [ticket, userRole],
    );

    const reportedDate = React.useMemo(
        () => (ticket.reported_date ? formatToIST(ticket.reported_date) : "-"),
        [ticket.reported_date],
    );

    const cityState = React.useMemo(() => {
        const city = ticket.location_address?.city || "";
        const state = ticket.location_address?.state || "";
        return city && state ? `${city}, ${state}` : city || state || "-";
    }, [ticket.location_address]);

    /* ----------------------------- DELETE + REFRESH ------------------------- */

    const token = getBearerToken();
    const params = {
        status: "",
        fr_id: "",
        search_text: ""
    };
    const cookies = "";

    const [refreshing, setRefreshing] = React.useState(false);

    const handleDeleteAndRefresh = React.useCallback(async () => {
        setRefreshing(true);

        try {
            await deleteTicket(token, ticket.id, cookies);
            await getAllTicketsList(token, params, page, cookies);
        } finally {
            setRefreshing(false);
        }
    }, [token, ticket.id, cookies, params, page]);

    /* ------------------------------ RENDER ---------------------------------- */

    return (
        <Card
            className="mb-3 hover:shadow-md rounded-lg transition-shadow py-1 cursor-pointer"
            tabIndex={0}
            aria-label={`View details for ticket ${ticket.id}`}
            onClick={handleClick}
            onKeyDown={handleKeyDown}
        >
            <CardContent className="flex flex-col gap-3 p-4">
                {/* ID */}
                <div className="flex items-center justify-between">
                    <span className="text-muted-foreground font-semibold text-sm">
                        #{getTicketDisplayId(ticket)}
                    </span>
                    <span className="capitalize px-2 py-1 rounded text-xs font-semibold bg-gray-100 dark:bg-gray-800">  
                        {ticket.ticket_status ?? "NA"}
                    </span>
                    <span
                        className={`inline-flex items-center gap-2 px-1 py-1 rounded-sm text-xs ${priorityStyle.badge} ${priorityStyle.text}`}
                    >
                        <span className={`w-2 h-2 rounded-full ${priorityStyle.dot}`} />
                        {ticket.ticket_priority
                            ? ticket.ticket_priority.charAt(0).toUpperCase() +
                              ticket.ticket_priority.slice(1)
                            : "NA"}
                    </span>
                </div>

                {/* Title */}
                <div className="text-sm font-medium whitespace-pre-wrap break-words leading-snug">
                    {ticket.name}
                </div>

                {/* Meta */}
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>
                        Reported on{" "}
                        <span className="text-primary font-medium">{reportedDate}</span>
                    </span>
                </div>

                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin size={14} className="text-primary/70" />
                    <span className="truncate">{cityState}</span>
                </div>

                {/* Footer */}
                <div className="flex flex-col gap-2 pt-1">
                    {/* Agent */}
                    <div className="flex items-center gap-2">
                        <div
                            className={cn(
                                "h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold",
                                agentColor,
                            )}
                        >
                            {agentInitial}
                        </div>
                        <div className="flex flex-col min-w-0">
                            {agent?.full_name ? (
                                <>
                                    <span className="truncate font-semibold text-xs">
                                        {agent.full_name}
                                    </span>
                                    <span className="text-[10px] text-muted-foreground">
                                        Agent
                                    </span>
                                </>
                            ) : (
                                <span className="text-primary hover:underline text-xs">
                                    + Assign
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Requester */}
                    {requesterDisplay && (
                        <div className="flex items-center gap-2">
                            <div className="h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold bg-muted-foreground/20 text-muted-foreground">
                                {ticket.requester_name
                                    ?.split(" ")
                                    .map((n) => n[0]?.toUpperCase())
                                    .join("") || "?"}
                            </div>

                            <div className="flex flex-col min-w-0">
                                <span className="truncate font-semibold text-xs">
                                    {requesterDisplay}
                                </span>
                                <span className="text-[10px] text-muted-foreground">
                                    Requester
                                </span>
                            </div>
                        </div>
                    )}
                </div>
                <Separator className="my-1" />
                 {/* Actions */}
                <div className="flex justify-evenly gap-2 items-center">
                    <TicketActionsIcons
                        ticket={ticket}
                        meta={{
                            deleteTicket,
                            getAllTicketsList,
                            token,
                            params,
                            page,
                            cookies,
                            onTicketDeleted: handleDeleteAndRefresh,
                            goToTicketDetails,
                        }}
                    />
                </div>
            </CardContent>
        </Card>
    );
}

/* -------------------------------------------------------------------------- */
/*                                 MAIN VIEW                                   */
/* -------------------------------------------------------------------------- */

interface KanbanViewProps {
    tickets: TicketRow[];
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
    isCustomerTrialExpired = false,
    currentPage = 1,
}: KanbanViewProps) {
    /* ------------------------------ HOOKS ----------------------------------- */

    const userRole = getUserRole();
    const token = getBearerToken();

    const [boardData, setBoardData] = React.useState<
        Record<TicketStatus, TicketRow[]>
    >(() =>
        Object.keys(STATUS_MAP).reduce(
            (acc, key) => ({ ...acc, [key]: [] }),
            {} as Record<TicketStatus, TicketRow[]>,
        ),
    );

    /* ------------------------------ EFFECTS --------------------------------- */

    // Group tickets by status
    React.useEffect(() => {
        const grouped = Object.keys(STATUS_MAP).reduce(
            (acc, key) => ({ ...acc, [key]: [] }),
            {} as Record<TicketStatus, TicketRow[]>,
        );

        for (const t of tickets) {
            const statusKey = (Object.keys(STATUS_MAP) as TicketStatus[]).find(
                (s) =>
                    s.toLowerCase() ===
                    t.ticket_status.toLowerCase().replace(/\s+/g, "_"),
            );

            if (statusKey) grouped[statusKey].push(t);
            else grouped.OPEN.push(t);
        }

        setBoardData(grouped);
    }, [tickets]);

    // Load from session
    // React.useEffect(() => {
    //     const saved = sessionStorage.getItem("kanban-board");
    //     if (!saved) return;

    //     try {
    //         const parsed = JSON.parse(saved);
    //         setBoardData(parsed);
    //     } catch {
    //         console.error("Invalid session storage data for kanban-board");
    //     }
    // }, []);

    // Save to session
    React.useEffect(() => {
        if (Object.values(boardData).some((col) => col.length > 0)) {
            sessionStorage.setItem("kanban-board", JSON.stringify(boardData));
        }
    }, [boardData]);

    /* ------------------------------ CALLBACKS ------------------------------- */

    const onDragEnd = React.useCallback(
        (result: DropResult) => {
            const { source, destination } = result;
            if (!destination) return;

            const sourceId = source.droppableId as TicketStatus;
            const destId = destination.droppableId as TicketStatus;

            if (sourceId !== destId) return;

            const updatedCol = [...boardData[sourceId]];
            const [moved] = updatedCol.splice(source.index, 1);
            updatedCol.splice(destination.index, 0, moved);

            const updatedBoard = { ...boardData, [sourceId]: updatedCol };

            setBoardData(updatedBoard);
            sessionStorage.setItem("kanban-board", JSON.stringify(updatedBoard));
        },
        [boardData],
    );

    /* ------------------------------ CONDITIONALS ----------------------------- */

    if (loading) {
        const skeletonCols = Array.from({ length: 5 });

        return (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 w-full">
                {skeletonCols.map((_, idx) => (
                    <div
                        key={idx}
                        className="flex flex-col gap-4 min-w-[250px] bg-muted/30 p-3 rounded-xl border shadow-sm"
                    >
                        <div className="flex justify-between">
                            <Skeleton className="h-5 w-24" />
                            <Skeleton className="h-5 w-5 rounded-full" />
                        </div>

                        {[1, 2, 3].map((_, i) => (
                            <Card key={i} className="h-52">
                                <CardContent className="p-4 flex flex-col gap-3">
                                    <Skeleton className="h-4 w-16" />
                                    <Skeleton className="h-4 w-full" />
                                    <Skeleton className="h-4 w-3/4" />
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ))}
            </div>
        );
    }

    if (error) {
        return <div className="text-red-500 text-center">{error}</div>;
    }

    if (isCustomerTrialExpired) {
        return (
            <div className="text-center text-gray-500 py-8">
                Trial expired. Upgrade to access the Kanban view.
            </div>
        );
    }

    /* ------------------------------ RENDER ---------------------------------- */

    const statusColors: Partial<Record<TicketStatus, string>> = {
        OPEN: "bg-gray-50 dark:bg-gray-900/50",
        PENDING: "bg-yellow-50 dark:bg-yellow-900/30",
        CLOSED: "bg-gray-100 dark:bg-gray-800",
        RESOLVED: "bg-green-50 dark:bg-green-900/30",
        REOPEN: "bg-blue-50 dark:bg-blue-900/30",
    };

    return (
        <div className="p-2 w-full overflow-x-auto">
            <DragDropContext onDragEnd={onDragEnd}>
                <div
                        className={cn(
                            "flex flex-nowrap gap-4 overflow-x-auto",
                            "md:grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 md:overflow-x-hidden",
                            "min-h-[calc(100vh-200px)]",
                            "transition-all duration-200 ease-in-out"
                        )}
                        style={{ alignItems: "stretch" }}
                    >
                    {(Object.entries(boardData) as [TicketStatus, TicketRow[]][]).map(
                        ([statusKey, tasks]) => (
                            <Droppable droppableId={statusKey} key={statusKey}>
                                {(provided) => (
                                    <div
                                        ref={provided.innerRef}
                                        {...provided.droppableProps}
                                        className={cn(
                                            "flex flex-col rounded-lg border shadow-sm bg-card min-w-[280px] md:min-w-0 h-full",
                                        )}
                                        style={{
                                            background:
                                                statusColors[statusKey] ||
                                                "var(--background)",
                                        }}
                                    >
                                        {/* Header */}
                                        <div className="flex items-center justify-between px-4 py-3 border-b bg-muted/40 rounded-t-lg">
                                            <h2 className="text-sm font-semibold">
                                                {STATUS_MAP[statusKey]}
                                            </h2>
                                            <span className="text-xs font-medium text-muted-foreground">
                                                {tasks.length}
                                            </span>
                                        </div>

                                        {/* Cards */}
                                        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3 scrollbar-thin scrollbar-thumb-muted-foreground/30">
                                            {tasks.length > 0 ? (
                                                tasks.map((t, index) => (
                                                    <Draggable
                                                        key={t.id}
                                                        draggableId={String(t.id)}
                                                        index={index}
                                                    >
                                                        {(provided) => (
                                                            <div
                                                                ref={provided.innerRef}
                                                                {...provided.draggableProps}
                                                                {...provided.dragHandleProps}
                                                            >
                                                                <KanbanTicketCard
                                                                    ticket={t}
                                                                    page={currentPage}
                                                                    userRole={userRole}
                                                                />
                                                            </div>
                                                        )}
                                                    </Draggable>
                                                ))
                                            ) : (
                                                <div className="text-sm text-muted-foreground text-center py-6 italic">
                                                    No tickets
                                                </div>
                                            )}

                                            {provided.placeholder}
                                        </div>
                                    </div>
                                )}
                            </Droppable>
                        ),
                    )}
                </div>
            </DragDropContext>
        </div>
    );
}
