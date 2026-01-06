"use client";

import { BroadcastMessage } from "../types/types";
import { formatToIST } from "@/lib/utils";
import { User, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function MessageBubble({
  msg,
  isOwn,
  tab,
  onInfo,
}: {
  msg: BroadcastMessage;
  isOwn: boolean;
  tab: "incoming" | "outgoing";
  onInfo: (msg: BroadcastMessage) => void;
}) {
  const groupsText =
    msg.sender_details?.group_details?.map(g => g.name).join(", ") || msg.broadcast_by;

  return (
    <div className={`w-full mb-3 ${isOwn ? "text-right" : "text-left"}`}>
      {/* Header */}
      <div
        className={`
          inline-block rounded-2xl px-3 py-2
          max-w-[85%] sm:max-w-[70%] md:max-w-[60%]
         bg-muted
        `}
      >
        <div
          className={`flex items-center gap-1 mb-1 ${isOwn ? "justify-end" : "justify-start"
            }`}
        >
          {!isOwn && <User className="h-4 w-4 text-muted-foreground" />}

          <span className="text-sm font-semibold">
            {isOwn ? "You" : msg.sender_details?.full_name}
          </span>

          {/* INFO BUTTON */}
          {tab === "incoming" ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-5 w-5"
                >
                  <Info className="h-4 w-4 text-muted-foreground" />
                </Button>
              </TooltipTrigger>

              <TooltipContent className="max-w-xs text-xs">
                <p className="text-sm-foreground">
                  {groupsText || "—"}
                </p>
              </TooltipContent>
            </Tooltip>
          ) : (
            <Button
              variant="ghost"
              size="icon"
              className="h-5 w-5"
              onClick={() => onInfo(msg)}
            >
              <Info className="h-4 w-4 text-muted-foreground" />
            </Button>
          )}
        </div>

        {/* Bubble */}

        <p className="text-sm leading-snug break-words">
          {msg.message_text}
        </p>
      </div>

      {/* Timestamp */}
      <div
        className={`mt-1 text-xs text-muted-foreground ${isOwn ? "text-right" : "text-left"
          }`}
      >
        {formatToIST(msg.created_at)}
      </div>
    </div>
  );
}
