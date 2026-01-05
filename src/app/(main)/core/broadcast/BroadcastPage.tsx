"use client";

import { useEffect, useState } from "react";
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

import { BroadcastList } from "./components/BroadcastList";
import { BroadcastInput } from "./components/BroadcastInput";
import { GroupSelector } from "./helper/GroupSelector";
import { MessageInfo } from "./components/MessageInfo";

import {
  getAllGroups,
  getBroadcastMessages,
  sendBroadcastMessage,
} from "./services/index";

import { BroadcastMessage, Group } from "./types/types";
import { authUtils } from "@/lib/auth-utils";

export default function BroadcastPage() {
  const [tab, setTab] = useState<"incoming" | "outgoing">("incoming");
  const [messages, setMessages] = useState<BroadcastMessage[]>([]);
  const [page, setPage] = useState(1);

  const [allGroups, setAllGroups] = useState<Group[]>([]);
  const [selectedGroups, setSelectedGroups] = useState<Group[]>([]);
  const [groupSearch, setGroupSearch] = useState("");

  const [activeMessage, setActiveMessage] =
    useState<BroadcastMessage | null>(null);

  const myUserId = authUtils.getUser()?.id;
  const token = authUtils.getToken() || "";

  /* ---------------------------------- */
  /* Reset messages when tab changes     */
  /* ---------------------------------- */
  useEffect(() => {
    setMessages([]);
    setPage(1);
  }, [tab]);

  /* ---------------------------------- */
  /* Fetch all groups (once)             */
  /* ---------------------------------- */
  useEffect(() => {
    getAllGroups(token).then(res => {
      setAllGroups(res?.data ?? []);
    });
  }, []);

  /* ---------------------------------- */
  /* Fetch broadcast messages            */
  /* ---------------------------------- */
  useEffect(() => {
    getBroadcastMessages(token, tab, page).then(res => {
      const results = res?.data?.[0]?.results ?? [];

      setMessages(prev => {
        const map = new Map<number, BroadcastMessage>();

        [...prev, ...results].forEach(msg => {
          map.set(msg.id, msg);
        });

        return Array.from(map.values()).sort(
          (a, b) =>
            new Date(a.created_at).getTime() -
            new Date(b.created_at).getTime()
        );
      });
    });
  }, [tab, page]);

  /* ---------------------------------- */
  /* Send broadcast message              */
  /* ---------------------------------- */
  const handleSend = async (text: string) => {
    if (selectedGroups.length === 0) return;

    const resp = await sendBroadcastMessage(
      text,
      selectedGroups.map(g => g.id),
      token
    );

    const newMsg = resp?.data?.[0];
    if (newMsg) {
      setMessages(prev => [...prev, newMsg]);
    }
  };

  /* ---------------------------------- */
  /* Full screen Message Info            */
  /* ---------------------------------- */
  if (activeMessage) {
    return (
      <MessageInfo
        msg={activeMessage}
        onBack={() => setActiveMessage(null)}
      />
    );
  }

  /* ---------------------------------- */
  /* Main UI                             */
  /* ---------------------------------- */
  return (
    <div className="flex flex-col h-full">
      {/* Tabs */}
      <Tabs
        value={tab}
        onValueChange={v =>
          setTab(v as "incoming" | "outgoing")
        }
        className="px-3 pt-3"
      >
        <TabsList
          className="
            grid grid-cols-2
            w-full max-w-sm mx-auto
            rounded-full
            bg-muted
            p-1
          "
        >
          <TabsTrigger
            value="incoming"
            className="
              rounded-full
              data-[state=active]:bg-background
              data-[state=active]:shadow-sm
            "
          >
            Incoming
          </TabsTrigger>

          <TabsTrigger
            value="outgoing"
            className="
              rounded-full
              data-[state=active]:bg-background
              data-[state=active]:shadow-sm
            "
          >
            Outgoing
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Group selector (Outgoing only) */}
      {tab === "outgoing" && (
        <GroupSelector
          groups={allGroups}
          selected={selectedGroups}
          onChange={setSelectedGroups}
          search={groupSearch}
          onSearch={setGroupSearch}
        />
      )}

      {/* Message list */}
      <BroadcastList
        messages={messages}
        myUserId={myUserId}
        tab={tab}
        onMessageInfo={setActiveMessage}
      />

      {/* Input (Outgoing only) */}
      {tab === "outgoing" && (
        <BroadcastInput
          onSend={handleSend}
          selectedGroupsCount={selectedGroups.length}
        />
      )}
    </div>
  );
}
