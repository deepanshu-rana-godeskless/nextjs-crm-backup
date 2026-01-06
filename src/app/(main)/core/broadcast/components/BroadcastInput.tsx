"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SendHorizonal } from "lucide-react";

export function BroadcastInput({
  onSend,
  selectedGroupsCount,
}: {
  onSend: (text: string) => void;
  selectedGroupsCount: number;
}) {
  const [text, setText] = useState("");

  const canSend = text.trim() && selectedGroupsCount > 0;

  return (
    <div className="border-t bg-background p-3">
      <div className="flex items-center gap-2">
        <Input
          placeholder={
            selectedGroupsCount === 0
              ? "Select at least one group to send"
              : "Broadcast message"
          }
          value={text}
          onChange={e => setText(e.target.value)}
          disabled={selectedGroupsCount === 0}
          className="flex-1 rounded-full"
          onKeyDown={e => {
            if (e.key === "Enter" && canSend) {
              onSend(text.trim());
              setText("");
            }
          }}
        />

        <Button
          size="icon"
          className="rounded-full"
          disabled={!canSend}
          onClick={() => {
            onSend(text.trim());
            setText("");
          }}
        >
          <SendHorizonal className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
