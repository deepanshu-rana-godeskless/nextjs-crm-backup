// hooks/useTicketSocket.ts
"use client";

import { getSocketBaseUrl } from "@/lib/api-utils";
import { useEffect, useRef, useState } from "react";
import { useTicketSocketStore } from "../../stores/ticketSocketStore";

type AnyMsg = Record<string, any>;

const getCanonicalId = (m: AnyMsg) =>
    m?.id ?? m?.message_id ?? m?.uuid ?? m?._id ?? null;

const normalizeIncoming = (raw: any) => {
    // raw might be { message: { ... } } or the message object itself
    const payload = raw?.message ?? raw;

    // unify text field
    const text =
        payload?.message_text ??
        payload?.message ??
        payload?.body ??
        payload?.text ??
        "";

    // ensure created_at
    const created_at = payload?.created_at ?? payload?.timestamp ?? new Date().toISOString();

    const normalized: AnyMsg = {
        ...payload,
        message_text: typeof text === "string" ? text : String(text ?? ""),
        created_at,
        _cid: payload._cid ?? getCanonicalId(payload),
        visit_id: payload.visit_id ?? payload.visit,
    };

    return normalized;
};

export const useTicketSocket = (ticketId: number | undefined, userToken: string | undefined, onEvent?: (msg: AnyMsg) => void) => {
    const [socketMessages, setSocketMessages] = useState<AnyMsg[]>([]);
    const [isOpen, setIsOpen] = useState(false);

    const socketRef = useRef<WebSocket | null>(null);
    // keep set of canonical ids seen (to dedupe)
    const seenIdsRef = useRef<Set<string>>(new Set());
    const baseUrl = getSocketBaseUrl();
    let heartbeatInterval: NodeJS.Timeout;
    const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const heartbeatRef = useRef<NodeJS.Timeout | null>(null);

    const url =
        ticketId && userToken
            ? `${baseUrl}/new-platform/ws/dispatcher_socket/${ticketId}/?user_token=${userToken}`
            : null;

    const { setLastEvent } = useTicketSocketStore.getState();


    const connectSocket = () => {
        if (!url) return;

        // ✅ DO NOT reconnect if already open or connecting
        if (
            socketRef.current &&
            (socketRef.current.readyState === WebSocket.OPEN ||
                socketRef.current.readyState === WebSocket.CONNECTING)
        ) {
            console.log("[SOCKET] Already connected or connecting — skip");
            return;
        }

        console.log("[SOCKET] Creating new connection");

        const socket = new WebSocket(url);
        socketRef.current = socket;

        socket.onopen = () => {
            console.log("[SOCKET] OPEN");
            setIsOpen(true);

            // ✅ heartbeat
            heartbeatRef.current = setInterval(() => {
                if (socket.readyState === WebSocket.OPEN) {
                    socket.send(JSON.stringify({ type: "ping" }));
                }
            }, 25000);
        };

        socket.onmessage = (event) => {
            let raw;
            try {
                raw = JSON.parse(event.data);
            } catch {
                return;
            }

            const data = raw?.message ?? raw;
            console.log("[SOCKET] Received data:", data);

            // setLastEvent(data);   // ⬅ GLOBAL UPDATE
            // onEvent?.(data);
            const isChat =
                data?.type === "d_to_c_message" ||
                data?.type === "fr_2_d_message" ||
                data?.type === "c_to_d_message";

            const isWhatsApp = data?.source === "whatsApp";
            const isSMS = data?.source === "sms";

            if (isChat || isWhatsApp || isSMS || data?.visit) {
                const normalized = normalizeIncoming(data);
                const cid = normalized._cid;

                setSocketMessages((prev) => {
                    // remove matching optimistic message
                    // const withoutOptimistic = prev.filter(
                    //     (m) => !(m._optimistic && m._cid && m._cid === normalized._cid)
                    // );

                    const withoutOptimistic = prev.filter(
                        (m) =>
                            !(
                                m._optimistic &&
                                normalized.type === "fr_2_d_message" &&
                                m.visit_id === normalized.visit_id &&
                                m.message_text === normalized.message_text
                            )
                    );

                    const key =
                        normalized.id ??
                        normalized.message_id ??
                        normalized.uuid ??
                        normalized._cid;

                    if (seenIdsRef.current.has(String(key))) return withoutOptimistic;

                    seenIdsRef.current.add(String(key));
                    return [...withoutOptimistic, normalized];
                });


            }
            else if (data?.type === "C_to_D_video_call") {

            }
        };

        socket.onerror = (err) => {
            console.log("[SOCKET] ERROR", err);
        };

        socket.onclose = () => {
            console.log("[SOCKET] CLOSED");
            setIsOpen(false);

            // ✅ cleanup heartbeat
            if (heartbeatRef.current) {
                clearInterval(heartbeatRef.current);
                heartbeatRef.current = null;
            }

            // ✅ reconnect ONLY after close
            reconnectTimeoutRef.current = setTimeout(() => {
                connectSocket();
            }, 3000);
        };
    };

    useEffect(() => {
        if (!ticketId || !userToken) return;

        connectSocket();

        return () => {
            console.log("[SOCKET] Cleanup → Closing connection");

            // ✅ stop reconnect attempts
            if (reconnectTimeoutRef.current) {
                clearTimeout(reconnectTimeoutRef.current);
                reconnectTimeoutRef.current = null;
            }

            // ✅ stop heartbeat
            if (heartbeatRef.current) {
                clearInterval(heartbeatRef.current);
                heartbeatRef.current = null;
            }

            // ✅ close socket manually
            if (socketRef.current) {
                socketRef.current.onclose = null; // prevent reconnect
                socketRef.current.close();
                socketRef.current = null;
            }

            setIsOpen(false);
        };
    }, [ticketId, userToken]);


    const send = (payload: any) => {
        const socket = socketRef.current;
        console.log("[SOCKET] Attempting to send:", payload);

        if (!socket) return console.log("[SOCKET] FAIL → socket missing");

        if (socket.readyState === WebSocket.CONNECTING) {
            console.log("[SOCKET] WAIT → retrying in 200ms");
            setTimeout(() => send(payload), 200);
            return;
        }

        if (socket.readyState !== WebSocket.OPEN) {
            console.log("[SOCKET] FAIL → Socket not open:", socket.readyState);
            return;
        }

        const clientCid = `cid-${Date.now()}-${Math.random()}`;

        const payloadWithCid = {
            ...payload,
            _cid: clientCid, // 🔥 REQUIRED
        };
        const isRealtime =
            payload?.type === "d_to_c_message" ||
            payload?.type === "fr_2_d_message" ||
            payload?.visit;

        socket.send(JSON.stringify(payloadWithCid));
        console.log("[SOCKET] SENT:", payloadWithCid);
        if (!isRealtime) return; // ❌ skip optimistic for SMS/WA

        // 🔥 OPTIMISTIC APPEND (REQUIRED)
        // const optimisticMsg = normalizeIncoming({
        //     ...payload,
        //     created_at: new Date().toISOString(),
        //     _optimistic: true,
        // });

        // setSocketMessages((prev) => {
        //     const cid = optimisticMsg._cid;
        //     if (cid && seenIdsRef.current.has(cid)) return prev;
        //     if (cid) seenIdsRef.current.add(cid);

        //     return [
        //         ...prev,
        //         {
        //             ...optimisticMsg,
        //             visit: optimisticMsg.visit ?? optimisticMsg.visit_id,
        //         },
        //     ];
        // });

        const optimisticMsg: AnyMsg = {
            _cid: clientCid,
            message_text: payload.message,
            created_at: new Date().toISOString(),
            sender_role: payload.sender_role,
            receiver_role: payload.receiver_role,
            type: payload.type,
            visit_id: payload.visit,
            _optimistic: true,
        };

        if (payload.type === "fr_2_d_message") {
            optimisticMsg.visit_id = payload.visit;
        }

        if (payload.type === "d_to_c_message") {
            optimisticMsg.ticket = payload.ticket;
        }

        setSocketMessages((prev) => [...prev, optimisticMsg]);

        // Do NOT optimistic-append. Server will echo; hook will capture and dedupe.
    };

    const resetSocketMessages = () => {
        setSocketMessages([]);
        seenIdsRef.current.clear();
    };
    return { socketMessages, send, isOpen, _internal: { seenIdsRef }, resetSocketMessages };
};