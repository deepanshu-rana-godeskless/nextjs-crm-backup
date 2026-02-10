// engage-view-tabs.tsx
"use client";
 
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import Image from "next/image";
 
import Message from "../../../assets/messages.png";
import whatsapp from "../../../assets/logo.png";
import facetime from "../../../assets/facetime.png";
import chatIcon from "../../../assets/chat.png";
 
import CustomerChatView from "../../views/engage/customer-chat-view";
import FieldAgentListChat from "./field-agent-list-chat";
 
import { TicketDetails } from "../../../types/ticket-details";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import VideoCallContainer from "./video-call-container";
import { useVideoCallStore } from "@/stores/videoCallStore";
import { getPCCNumbers, getWaSmsChatMessages, getChatMessages, sendSmsWhatsappMessage, uploadAttachment, sendVideoReqToCust } from "../../../services";
import { useTicketSocket } from "../../../hooks/useTicketSocket";
import { buildSocketPayload } from "../../helpers/buildPayload";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
 
const TABS = [
    { key: "customer", label: "Customer" },
    { key: "agent", label: "Field Agent" },
];
 
export default function EngageViewTabs({ ticket }: { ticket: TicketDetails | null }) {
    const [activeTab, setActiveTab] = useState("customer");
    const [selectedChannel, setSelectedChannel] = useState("sms");
 
    const [token, setToken] = useState<string | null>(null);
    const [pccData, setPccData] = useState<any>(null);
 
    // API messages state (page 1)
    const [apiMessages, setApiMessages] = useState<any[]>([]);
    const [loadingComments, setLoadingComments] = useState(false);
    const [commentsError, setCommentsError] = useState<string | null>(null);
    const [pageNo, setPageNo] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    // const [showVideoModal, setShowVideoModal] = useState(false);
    // const [showPip, setShowPip] = useState(false);
    const [channelLoading, setChannelLoading] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);
    const [uploading, setUploading] = useState(false);
    const [showVideoRequestDialog, setShowVideoRequestDialog] = useState(false);
 
    // SOCKET hook
    const { socketMessages, send, isOpen, resetSocketMessages } = useTicketSocket(ticket?.id, token ?? undefined);
 
    // -------------------------
    // Load token once
    // -------------------------
    useEffect(() => {
        resetSocketMessages();
    }, [activeTab, selectedChannel]);
    
    useEffect(() => {
        const storedToken = localStorage.getItem("token");
        if (storedToken) setToken(storedToken);
    }, []);
 
    // -------------------------
    // Load PCC Numbers when token or ticket.id changes
    // -------------------------
    useEffect(() => {
        if (!token || !ticket?.id) return;
        fetchPccNumbers(token);
    }, [token, ticket?.id]);
 
    const fetchPccNumbers = async (token: string) => {
        try {
            const resp = await getPCCNumbers(token, { ticket_id: ticket?.id });
            if (resp.status && resp.data?.[0]) setPccData(resp.data[0]);
        } catch (error) {
            console.error("Error fetching PCC Numbers:", error);
        }
    };
 
    // derive fromNumber
    const fromNumber = useMemo(() => {
        if (!pccData) return null;
        const sms = pccData.sms_number;
        const whatsappSafe =
            pccData.whatsapp_number ||
            pccData.wa_number ||
            pccData.whatsapp_no ||
            pccData.whatsappNo ||
            pccData.wp_number ||
            pccData.whatsapp ||
            null;
        return {
            sms,
            whatsApp: whatsappSafe,
            chat: null,
            video: null,
        }[selectedChannel];
    }, [selectedChannel, pccData]);
 
    // -------------------------
    // Fetch initial messages depending on channel
    // -------------------------
    useEffect(() => {
        if (!token || !pccData) return;
 
        if (selectedChannel === "sms" || selectedChannel === "whatsApp") {
            if (!fromNumber) return;
            fetchComments(token, fromNumber);
        } else if (selectedChannel === "chat") {
            fetchChatMessages(token);
        }
 
        // if (selectedChannel === "video") {
        //     setShowVideoModal(true);
        //     setShowPip(false);  // hide PIP if user reopens video
 
        // }
 
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedChannel, pccData, token]);
 
    const fetchComments = async (token: string, fromNumber: string) => {
        setLoadingComments(true);
        setCommentsError(null);
        setPageNo(1);
        setHasMore(true);
        setChannelLoading(true);
 
        try {
            const payload = {
                ticket: ticket?.id,
                from_number: fromNumber,
                to_number: pccData.customer_phone_number,
                source: selectedChannel,
                pageNo: 1,
            };
            const resp = await getWaSmsChatMessages(token, 1, payload);
            const firstPage = resp?.data?.[0];
            if (!firstPage) {
                setApiMessages([]);
                setHasMore(false);
            } else {
                setHasMore(firstPage.next !== null);
                const arr = firstPage.results || [];
                arr.sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
                setApiMessages(arr);
            }
        } catch (err: any) {
            console.error("Fetch comments error:", err);
            setCommentsError(err?.message ?? "Failed to load messages");
        } finally {
            setLoadingComments(false);
            setChannelLoading(false);
        }
    };
 
    const fetchChatMessages = async (token: string) => {
        setLoadingComments(true);
        setCommentsError(null);
        setPageNo(1);
        setHasMore(true);
        setChannelLoading(true);
 
 
        try {
            const resp = await getChatMessages(token, 1, ticket?.id, ticket?.requester_id);
            const page = resp?.results || [];
            page.sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
            setApiMessages(page);
            setHasMore(!!resp?.data?.next);
        } catch (err: any) {
            setCommentsError(err?.message ?? "Error fetching chat messages");
        } finally {
            setLoadingComments(false);
            setChannelLoading(false);
 
        }
    };
 
    // pagination (sms/wa)
    const loadOldMessages = async () => {
        if (!apiMessages.length || !hasMore || !token || !pccData) return;
        setIsLoadingMore(true);
        const nextPage = pageNo + 1;
        const payload = {
            ticket: ticket?.id,
            from_number: fromNumber,
            to_number: pccData.customer_phone_number,
            source: selectedChannel,
            pageNo: nextPage,
        };
        try {
            const resp = await getWaSmsChatMessages(token, nextPage, payload);
            const page = resp?.data?.[0];
            if (!page || page.results.length === 0) {
                setHasMore(false);
                setIsLoadingMore(false);
                return;
            }
            setHasMore(page.next !== null);
            const older = [...page.results];
            older.sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
            setApiMessages((prev) => [...older, ...prev]);
            requestAnimationFrame(() => {
                const container = document.getElementById("chat-container");
                if (container) {
                    container.scrollTop = container.scrollHeight - (container.scrollHeight - container.clientHeight);
                }
            });
            setPageNo(nextPage);
        } catch (err) {
            console.error("Pagination error:", err);
        } finally {
            setIsLoadingMore(false);
        }
    };
 
    const loadOldChatMessages = async () => {
        if (!hasMore || !token) return;
        setIsLoadingMore(true);
        const nextPage = pageNo + 1;
        try {
            const resp = await getChatMessages(token, nextPage, ticket?.id, ticket?.requester_id);
            const older = resp?.results || [];
            if (!older.length) {
                setHasMore(false);
                setIsLoadingMore(false);
                return;
            }
            older.sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
            setApiMessages((prev) => [...older, ...prev]);
            setPageNo(nextPage);
            setHasMore(!!resp?.data?.next);
        } catch (err) {
            console.error("Chat pagination error:", err);
        } finally {
            setIsLoadingMore(false);
        }
    };
 
    // -------------------------
    // MERGE API + SOCKET messages (dedupe)
    // -------------------------
    const mergeAndDedupe = (api: any[], socket: any[]) => {
        const map = new Map<string, any>();
        const pushToMap = (m: any) => {
            // compute id key: check various fields
            const id = m?.id ?? m?.message_id ?? m?.uuid ?? m?._cid ?? `${m?.created_at}-${m?.message_text ?? m?.message ?? Math.random()}`;
            const key = String(id);
            if (!map.has(key)) map.set(key, m);
        };
 
        // add API in order
        api.forEach((m) => pushToMap(m));
        // then socket (newer) — overrides if missing
        socket.forEach((m) => pushToMap(m));
 
        // return sorted by created_at ascending
        const arr = Array.from(map.values());
        arr.sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
        return arr;
    };
 
    // const mergedMessages = useMemo(() => {
    //     if (selectedChannel === "chat") {
    //         return mergeAndDedupe(apiMessages, socketMessages);
    //     }
    //     // sms / whatsapp → rely on API only, but include socket if backend also emits those
    //     return mergeAndDedupe(apiMessages, socketMessages);
    // }, [apiMessages, socketMessages, selectedChannel]);
 
 
    const filteredSocketMessages = useMemo(() => {
        return socketMessages.filter((m) => {
            // Customer CHAT only
            if (selectedChannel === "chat") {
                return m.type === "d_to_c_message" || m.type === "c_to_d_message";
            }
 
            // SMS / WhatsApp
            if (selectedChannel === "sms" || selectedChannel === "whatsApp") {
                return m.source === selectedChannel;
            }
 
            return false;
        });
    }, [socketMessages, selectedChannel]);
 
    const mergedMessages = useMemo(() => {
        return mergeAndDedupe(apiMessages, filteredSocketMessages);
    }, [apiMessages, filteredSocketMessages]);
 
    // -------------------------
    // handle send
    // -------------------------
    const handleSendMessage = async (text: string, file: any) => {
        if (!ticket?.id || !token || !pccData) return;
 
        let attachmentId = null;
        let fileSize = null;
 
        // 1️⃣ If file exists → upload first
        if (file) {
            setUploading(true);
            const uploadResp = await uploadAttachment(token, file);
            console.log("uploadResp", uploadResp);
            console.log("data", uploadResp?.data);
            console.log("iddd", uploadResp?.data?.[0]?.id);
            attachmentId = uploadResp?.data?.[0]?.id ?? null;
            fileSize = file.size;
        }
        const receiverId = pccData.customer_id ?? ticket.requester_id ?? null;
 
        const payload = buildSocketPayload(
            selectedChannel as any,
            text,
            ticket.id,
            receiverId, attachmentId
        );
 
        // console.log("[SEND PAYLOAD]", payload);
 
        // 🔥 CHAT → send via socket
        if (selectedChannel === "chat") {
            send(payload);
            setUploading(false);
            return;
        }
 
        // If backend uses API for confirm, refresh after delay (keeps UI consistent)
        if (selectedChannel === "sms" || selectedChannel === "whatsApp") {
            await sendSmsWhatsappMessage(token, payload);   // <-- new API function
            setUploading(false);
            // after success, refresh the chat list
            // setTimeout(() => {
            //     fetchComments(token, fromNumber);
            // }, 300);
        }
    };
    const sendVideoRequestMessageToCustomer = async () => {
        try {
            const payload = {
                ticket_id: ticket?.id,
                reciever_user: ticket?.requester_id,
                sender_role: "Dispatcher",
                receiver_role: "Customer"
            }
            const resp = await sendVideoReqToCust(token!, payload);
            const page = resp?.results || [];
            console.log("resp of video req", resp);
            setShowVideoRequestDialog(true);
        } catch (err: any) {
        } finally {
        }
    };
    // -------------------------
    // UI
    // -------------------------
    return (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
 
            <TabsList className="flex gap-2 p-1 bg-transparent rounded-lg">
                {TABS.map((tab) => (
                    <TabsTrigger
                        key={tab.key}
                        value={tab.key}
                        className={`
              px-4 py-4 text-sm font-medium rounded-md border transition-all
              ${activeTab === tab.key ? "border-primary bg-primary/10" : "border border-border hover:text-foreground"}
            `}
                    >
                        {tab.label}
                    </TabsTrigger>
                ))}
            </TabsList>
 
            <TabsContent value="customer" className="flex-1 h-full overflow-hidden">
                <div className="h-150 flex border rounded-xl p-4 bg-card">
                    <div className="w-40 flex flex-col gap-4 pr-4 border-r">
                        <Button variant="secondary">{ticket?.requester_name}</Button>
 
                        {[
                            { key: "sms", label: "SMS", icon: Message },
                            { key: "whatsApp", label: "WhatsApp", icon: whatsapp },
                            { key: "chat", label: "Chat", icon: chatIcon },
                            { key: "video", label: "Video", icon: facetime },
                        ].map((item) => (
                            <div
                                key={item.key}
                                onClick={() => {
                                    if (selectedChannel === item.key) return; // ✅ DO NOTHING for same tab
 
                                    setChannelLoading(true);
                                    if (item.key === "video") {
                                        sendVideoRequestMessageToCustomer();
                                        // setCallInfo({
                                        //     ticketId: ticket?.id,
                                        //     requesterName: ticket?.requester_name,
                                        //     opponentId: ticket?.requester_id
                                        // });
                                        // setShowVideoModal(true);
                                        // setShowPip(false);
                                        setChannelLoading(false);
 
                                        return; // do not select the channel
                                    }
                                    setSelectedChannel(item.key);
                                }}
 
                                className={`
                                    w-full flex items-center gap-2 cursor-pointer px-3 py-2 rounded-md border
                                    ${selectedChannel === item.key && item.key !== "video"
                                        ? "border-primary bg-transparent"
                                        : "border-transparent hover:bg-muted"
                                    }
                                `}
 
                            >
                                <Image src={item.icon} alt="" width={28} height={28} />
                                <p className="text-sm">{item.label}</p>
                            </div>
                        ))}
                    </div>
 
                    <CustomerChatView
                        messages={mergedMessages}
                        ticket={ticket}
                        loading={loadingComments || channelLoading}
                        error={commentsError}
                        selectedChannel={selectedChannel}
                        onLoadMore={selectedChannel === "chat" ? loadOldChatMessages : loadOldMessages}
                        isLoadingMore={isLoadingMore}
                        hasMore={hasMore}
                        onSendMessage={handleSendMessage}
                        isOpen={isOpen}
                        setUploading={setUploading}
                        uploading={uploading}
                        token={token}
                        isClosedOrResolved={true}
                    />
                </div>
            </TabsContent>
 
            <TabsContent value="agent">
                <div className="h-150 flex flex-col border rounded-xl p-0 bg-card">
                    <FieldAgentListChat ticket={ticket} />
                </div>
            </TabsContent>
            {/* FULL SCREEN VIDEO MODAL */}
            {/* FULL SCREEN VIDEO MODAL */}
 
            {/* <VideoCallContainer
                showVideoModal={showVideoModal}
                setShowVideoModal={setShowVideoModal}
                showPip={showPip}
                setShowPip={setShowPip}
 
                ticketId={ticket?.id}
                requesterName={ticket?.requester_name}
                // videoURL={someVideoUrl}
                opponentId={ticket?.requester_id}
            /> */}
 
            <Dialog open={showVideoRequestDialog} onOpenChange={setShowVideoRequestDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="text-center">Video Call Request</DialogTitle>
                        <DialogDescription className="text-center">
                            Message Sent Successfully to the Customer
                        </DialogDescription>
                    </DialogHeader>
                </DialogContent>
            </Dialog>
        </Tabs>
    );
}
 