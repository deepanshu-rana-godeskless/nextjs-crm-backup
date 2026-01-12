"use client";

import { useRef, useEffect } from "react";
import { BroadcastMessage } from "../types/types";
import { MessageBubble } from "../helper/MessageBubble";

export function BroadcastList({
  messages,
  myUserId,
  tab,
  onMessageInfo,
}: {
  messages: BroadcastMessage[];
  myUserId: number;
  tab: "incoming" | "outgoing";
  onMessageInfo: (msg: BroadcastMessage) => void;
}) {
  const bottomRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);
  return (
    <div className="flex-1 overflow-y-auto px-3 py-2">
      {messages.length === 0 && (
        <div className="text-center text-sm text-muted-foreground mt-10">
          No messages
        </div>
      )}

      {messages.map(msg => (
        <MessageBubble
          key={msg.id}
          msg={msg}
          isOwn={msg.sender === myUserId}
          tab={tab}
          onInfo={onMessageInfo}
        />
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
