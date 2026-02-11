"use client";

import { useEffect, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import clsx from "clsx";
import { TicketDetails } from "../../../types/ticket-details";
import { getFaToDispChatMessages, sendVideoReqToCust, uploadAttachment } from "../../../services";
import { authUtils } from "@/lib/auth-utils";
import CustomerChatView from "../../views/engage/customer-chat-view";
import { useTicketSocket } from "../../../hooks/useTicketSocket";
import { buildSocketPayload } from "../../helpers/buildPayload";
import { Video } from "lucide-react";
import { toastSuccess } from "@/components/ui/sonner";

type ApiVisit = {
    id: number;
    name: string;
    status: string;
    assigned_user?: {
        full_name?: string;
        role?: string;
        id?: number;
    };
    allType?: string;
};
type WorkOrder = {
    id: string;
    title: string;
    agent: string;
    type: string;
    allType: string;
    assigned_user?: {
        full_name?: string;
        role?: string;
        id?: number;
    };
    agetType: string | undefined;
    messages: { from: string; text: string }[];
};

export default function FieldAgentListChat({ ticket }: { ticket: TicketDetails | null }) {
    const [selectedWorkOrder, setSelectedWorkOrder] = useState<WorkOrder | null>(null);
    const [message, setMessage] = useState("");
    const [filterType, setFilterType] = useState("open");
    const [messages, setMessages] = useState<any[]>([]);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [pageNumber, setPageNumber] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [token, setToken] = useState("");

    const { socketMessages, send } = useTicketSocket(ticket?.id, token);
    useEffect(() => {
        const t = authUtils.getToken();
        if (t) setToken(t);
    }, []);
    const fetchVisitMessages = async (visitId: string | number) => {
        try {
            setLoadingMessages(true);


            const res = await getFaToDispChatMessages(
                token ?? "",
                1,
                ticket?.id,
                visitId
            );

            const page = res?.results || [];
            page.sort(
                (a: any, b: any) =>
                    new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
            );

            setMessages(page);
            setHasMore(!!res?.next);
            setPageNumber(1);

            // 🔥 THIS IS THE FIX
            setSelectedWorkOrder(
                workOrders.find((w) => w.id === String(visitId)) ?? null
            );
        } catch (err) {
            console.error("Failed to load messages", err);
            setMessages([]);
        } finally {
            setLoadingMessages(false);
        }
    };

    const loadMore = async () => {
        if (!selectedWorkOrder) return;

        const nextPage = pageNumber + 1;

        const res = await getFaToDispChatMessages(
            token ?? "",
            nextPage,
            ticket?.id,
            selectedWorkOrder.id
        );

        const older = res?.results || [];
        older.sort(
            (a: any, b: any) =>
                new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );

        setMessages((prev) => [...older, ...prev]);
        setHasMore(!!res?.next);
        setPageNumber(nextPage);
    };

    const videoCallToFA = async (agentType: string, visit_id: number, recieverID: number) => {
        toastSuccess(`Video call for FA Requested ${agentType}`);
        try {
            const payload = {
                ticket_id: ticket?.id,
                reciever_user: recieverID,
                sender_role: "Dispatcher",
                receiver_role: agentType,
                visit_id: visit_id,
                source: "gdcrm"

            }
            console.log("payload", payload);
            const resp = await sendVideoReqToCust(token ?? "", payload);
            const page = resp?.results || [];
            console.log("resp of video req", resp);
        } catch (err: any) {
        } finally {
        }
    }

    console.log("visits in FieldAgentListChat:", ticket?.visit_details);
    const workOrders: WorkOrder[] = (ticket?.visit_details || []).map(
        (visit: ApiVisit) => ({
            id: String(visit.id),
            title: visit.name,
            agent: visit.assigned_user?.full_name || "Unassigned",
            type: (visit.status.toLowerCase().includes("closed") || visit.status.toLowerCase().includes("resolved") || visit.status.toLowerCase().includes("cancelled") || visit.status.toLowerCase().includes("rejected by technician")) ? "closed" : "open",
            allType: visit.status,
            agetType: visit.assigned_user?.role,
            recieverID: visit.assigned_user?.id,
            messages: [],
        })
    );
    const filteredOrders = workOrders.filter((wo) => {
        if (filterType === "all") return true;
        return wo.type === filterType;
    });
    const isChatEnabled = useMemo(() => {
        if (!selectedWorkOrder) return false;

        const visit = ticket?.visit_details?.find(
            (v) => String(v.id) === selectedWorkOrder.id
        );

        if (!visit?.assigned_user) return false;

        const status = visit.status;

        return !(
            status === "Open" ||
            status === "Rejected by Technician"
        );
    }, [selectedWorkOrder, ticket]);


    const isChatEnabledClosednResolved = useMemo(() => {
        if (!selectedWorkOrder) return false;

        const visit = ticket?.visit_details?.find(
            (v) => String(v.id) === selectedWorkOrder.id
        );

        if (!visit?.assigned_user) return false;

        const status = visit.status;

        // ❌ disable ONLY for Closed & Resolved
        return !(status === "Closed" || status === "Resolved");
    }, [selectedWorkOrder, ticket]);

    // const combinedMessages = useMemo(() => {
    //     const vid = Number(selectedWorkOrder?.id);
    //     const map = new Map<string, any>();

    //     [...messages, ...socketMessages]
    //         .filter((m) => Number(m.visit_id ?? m.visit) === vid)
    //         .forEach((m) => {
    //             const key =
    //                 m.id ??
    //                 m.message_id ??
    //                 m.uuid ??
    //                 m._cid ??
    //                 `${m.created_at}-${m.message_text}`;
    //             map.set(String(key), m);
    //         });

    //     return Array.from(map.values()).sort(
    //         (a, b) =>
    //             new Date(a.created_at).getTime() -
    //             new Date(b.created_at).getTime()
    //     );
    // }, [messages, socketMessages, selectedWorkOrder]);

    const combinedMessages = useMemo(() => {
        const vid = Number(selectedWorkOrder?.id);

        const currentVisit = ticket?.visit_details?.find(
            (v) => Number(v.id) === vid
        );

        const currentAgentId = currentVisit?.assigned_user?.id;

        const map = new Map<string, any>();

        [...messages, ...socketMessages]
            .filter((m) =>
                Number(m.visit_id ?? m.visit) === vid &&
                (
                    m.sender?.id === currentAgentId ||
                    m.receiver?.id === currentAgentId
                )
            )
            .forEach((m) => {
                const key =
                    m.id ??
                    m.message_id ??
                    m.uuid ??
                    m._cid ??
                    `${m.created_at}-${m.message_text}`;
                map.set(String(key), m);
            });

        return Array.from(map.values()).sort(
            (a, b) =>
                new Date(a.created_at).getTime() -
                new Date(b.created_at).getTime()
        );
    }, [messages, socketMessages, selectedWorkOrder, ticket]);

    return (

        <div className="flex h-150 bg-background border-b border-border">

            {/* SIDEBAR */}
            <div className="w-50 border-r border-border bg-muted/30 flex flex-col">
                <div className="px-4 py-3 font-semibold text-lg border-b border-border">
                    Work Orders
                </div>
                <div className="flex gap-1 px-1 py-2 border-b border-border">
                    <button
                        onClick={() => setFilterType("open")}
                        className={clsx(
                            "px-2 py-1.5 text-xs rounded-full border transition",
                            filterType === "open"
                                ? "bg-primary text-primary-foreground border-primary"
                                : "bg-transparent border-border hover:bg-muted"
                        )}
                    >
                        Open
                    </button>

                    <button
                        onClick={() => setFilterType("closed")}
                        className={clsx(
                            "px-2 py-1.5 text-xs rounded-full border transition",
                            filterType === "closed"
                                ? "bg-primary text-primary-foreground border-primary"
                                : "bg-transparent border-border hover:bg-muted"
                        )}
                    >
                        Closed
                    </button>

                    <button
                        onClick={() => setFilterType("all")}
                        className={clsx(
                            "px-3 py-1.5 text-xs rounded-full border transition",
                            filterType === "all"
                                ? "bg-primary text-primary-foreground border-primary"
                                : "bg-transparent border-border hover:bg-muted"
                        )}
                    >
                        All
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto">
                    {filteredOrders.length === 0 && (
                        <p className="p-4 text-sm text-muted-foreground text-center">
                            No work orders found
                        </p>
                    )}

                    {filteredOrders.map((wo) => (
                        <div
                            key={wo.id}
                            onClick={() => {
                                fetchVisitMessages(wo.id);
                            }}
                            className={clsx(
                                "flex items-center justify-between px-4 py-3 cursor-pointer border-b border-border",
                                "hover:bg-muted transition-all",
                                selectedWorkOrder?.id === wo.id && "bg-muted font-semibold"
                            )}
                        >
                            <div>
                                <div className="text-sm">{wo.agent}</div>
                                <div className="text-xs text-muted-foreground">
                                    #{wo.id} {wo.title}
                                </div>
                            </div>

                            {/* RIGHT — Video call icon */}

                            {<button
                                onClick={(e) => {
                                    e.stopPropagation(); // 🔥 prevent row click
                                    if (wo.allType !== "Closed" && wo.allType !== "Resolved" && wo.allType !== "Open" && wo.assigned_user !== null && wo.allType !== 'Rejected by Technician' &&
                                        wo.agetType) {
                                        console.log("wo.assigned_user?.id", wo);
                                        videoCallToFA(wo.agetType, Number(wo.id), (wo as any).receiverID);
                                    }
                                }}
                                className="p-0 rounded-full hover:bg-muted-foreground/10 transition"
                            >
                                <Video
                                    className={`w-6 h-6 transition-colors ${(wo.allType !== "Closed" && wo.allType !== "Resolved" && wo.assigned_user !== null && wo.allType !== 'Rejected by Technician' && wo.allType !== "Open")
                                        ? "text-black-600"
                                        : "text-gray-300"
                                        }`}
                                />
                            </button>
                            }
                        </div>
                    ))}
                </div>
            </div>

            {/* CHAT SECTION */}

            <div className="flex-1 flex flex-col h-145" >
                {/* Header */}
                {/* <div className="p-4 border-b border-border">
                    {selectedWorkOrder ? (
                        <div>
                            <div className="text-lg font-semibold">{selectedWorkOrder.title}</div>
                            <div className="text-sm text-muted-foreground">
                                Field Agent: {selectedWorkOrder.agent}
                            </div>
                        </div>
                    ) : (
                        <div className="text-muted-foreground">Please select a work order</div>
                    )}
                </div> */}

                {/* Messages */}
                <div className="flex-1 overflow-y-auto space-y-3 [&::-webkit-scrollbar]:hidden">
                    {!selectedWorkOrder && (
                        <div className="flex h-full w-full items-center justify-center">
                            <p className="text-center text-muted-foreground">
                                Select a Work Order to view its chat
                            </p>
                        </div>

                    )}

                    {/* Chat Input */}
                    {selectedWorkOrder && (
                        <div className="flex p-0 bg-card flex-1 h-full overflow-hidden">
                            {isChatEnabled ? (
                                <CustomerChatView
                                    messages={combinedMessages}
                                    loading={loadingMessages}
                                    error={null}
                                    hasMore={hasMore}
                                    ticket={ticket}
                                    token={token}
                                    onLoadMore={loadMore}
                                    isLoadingMore={loadingMessages}
                                    onSendMessage={async (text, file) => {
                                        if (!selectedWorkOrder || !ticket) return;

                                        let attachmentId: number | undefined;

                                        if (file) {
                                            const uploadResp = await uploadAttachment(token, file);
                                            attachmentId = uploadResp?.data?.[0]?.id;
                                        }

                                        const visit = ticket?.visit_details?.find(
                                            (v) => String(v.id) === selectedWorkOrder.id
                                        );

                                        const receiverId = visit?.assigned_user?.id;

                                        if (!receiverId) {
                                            console.error("No assigned field agent for visit", visit);
                                            return;
                                        }

                                        const payload = buildSocketPayload(
                                            "visit_chat",
                                            text,
                                            ticket.id,
                                            receiverId,                     // REQUIRED
                                            attachmentId,
                                            undefined,
                                            undefined,
                                            undefined,
                                            Number(selectedWorkOrder.id)
                                        );

                                        if (payload) send(payload);

                                    }}
                                    isClosedOrResolved={isChatEnabledClosednResolved}
                                    isFAChat={true}
                                />) : (
                                <div className="flex h-full w-full items-center justify-center">
                                    <p className="text-center text-muted-foreground">
                                        Chat is disabled for this work order
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}