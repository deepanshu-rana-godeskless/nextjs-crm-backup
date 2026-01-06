// hooks/useNotificationSocket.ts
"use client";
 
import { getSocketBaseUrl } from "@/lib/api-utils";
import { useEffect, useRef, useState } from "react";
 
type NotificationPayload = Record<string, any>;
 
export const useNotificationSocket = (
    userToken?: string,
    onNotification?: (data: NotificationPayload) => void
) => {
    const [isOpen, setIsOpen] = useState(false);
 
    const socketRef = useRef<WebSocket | null>(null);
    const heartbeatRef = useRef<NodeJS.Timeout | null>(null);
    const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
 
    const baseUrl = getSocketBaseUrl();
 
    const url = userToken
        ? `${baseUrl}/ws/chat/disp_notification/`
        : null;
 
    const connectSocket = () => {
        if (!url) return;
<<<<<<< Updated upstream
 
        // ✅ DO NOT create duplicate sockets
=======

        // Does not create duplicate sockets
>>>>>>> Stashed changes
        if (
            socketRef.current &&
            (socketRef.current.readyState === WebSocket.OPEN ||
                socketRef.current.readyState === WebSocket.CONNECTING)
        ) {
            return;
        }
 
        console.log("[NOTIFICATION SOCKET] Connecting...");
 
        const socket = new WebSocket(url);
        socketRef.current = socket;
 
        socket.onopen = () => {
            console.log("[NOTIFICATION SOCKET] OPEN");
            setIsOpen(true);
 
            // ✅ Heartbeat to prevent idle disconnect
            heartbeatRef.current = setInterval(() => {
                if (socket.readyState === WebSocket.OPEN) {
                }
            }, 25000);
        };
 
        socket.onmessage = (event) => {
            let data: any;
            console.log("[NOTIFICATION SOCKET] Received event:", event);
 
            try {
                data = JSON.parse(event.data);
                console.log("[NOTIFICATION SOCKET] Received data:", data);
            } catch {
                return;
            }
 
            console.log("[NOTIFICATION SOCKET] EVENT:", data?.message?.type);
 
            // ✅ Ignore pong / keepalive
            if (data?.type === "pong") return;
 
            // ✅ Forward notification to UI layer
            onNotification?.(data);
        };
 
        socket.onerror = (err) => {
            console.log("[NOTIFICATION SOCKET] ERROR", err);
        };
 
        socket.onclose = () => {
            console.log("[NOTIFICATION SOCKET] CLOSED");
            setIsOpen(false);
 
            // ✅ clear heartbeat
            if (heartbeatRef.current) {
                clearInterval(heartbeatRef.current);
                heartbeatRef.current = null;
            }
 
            // ✅ reconnect ONLY after unexpected close
            reconnectTimeoutRef.current = setTimeout(() => {
                connectSocket();
            }, 3000);
        };
    };
 
    useEffect(() => {
        if (!userToken) return;
 
        connectSocket();
 
        return () => {
            // ✅ THIS RUNS ONLY ON LOGOUT / APP UNMOUNT
            console.log("[NOTIFICATION SOCKET] Cleanup → logout");
 
            if (reconnectTimeoutRef.current) {
                clearTimeout(reconnectTimeoutRef.current);
                reconnectTimeoutRef.current = null;
            }
 
            if (heartbeatRef.current) {
                clearInterval(heartbeatRef.current);
                heartbeatRef.current = null;
            }
 
            if (socketRef.current) {
                socketRef.current.onclose = null; // prevent reconnect
                socketRef.current.close();
                socketRef.current = null;
            }
 
            setIsOpen(false);
        };
    }, [userToken]);
 
    return { isOpen };
};