"use client";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MessageCircle, MessageSquare, Video } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import FieldAgentListChat from "./field-agent";
import Image from "next/image";
import Message from "../../../assets/messages.png";
import whatsapp from "../../../assets/logo.png";
import facetime from "../../../assets/facetime.png";
import chat from "../../../assets/chat.png";

const TABS = [
    { key: "customer", label: "Customer" },
    { key: "agent", label: "Field Agent" },
    // { key: "notes", label: "Notes" },
    // { key: "broadcast", label: "Broadcast" },
];

export default function EngageTabs() {

    const messagesContainerRef = useRef<HTMLDivElement | null>(null);
    const [showScrollDown, setShowScrollDown] = useState(false);
    const [activeTab, setActiveTab] = useState("customer");
    const [selectedChannel, setSelectedChannel] = useState("sms");
    const scrollToBottom = () => {
        messagesContainerRef.current?.scrollTo({
            top: messagesContainerRef.current.scrollHeight,
            behavior: "smooth",
        });
    };



    const dummyMessages = {
        sms: Array.from({ length: 20 }, (_, i) => ({
            text: `SMS dummy message ${i + 1}`,
            fromMe: i % 2 === 0,
            user: i % 2 === 0 ? "Gajanan Shinde" : "Adam Rollins",
        })),

        whatsapp: Array.from({ length: 20 }, (_, i) => ({
            text: `WhatsApp dummy message ${i + 1}`,
            fromMe: i % 2 === 0,
            user: i % 2 === 0 ? "Gajanan Shinde" : "Adam Rollins",
        })),

        chat: Array.from({ length: 20 }, (_, i) => ({
            text: `Chat dummy message ${i + 1}`,
            fromMe: i % 2 === 0,
            user: i % 2 === 0 ? "Gajanan Shinde" : "Adam Rollins",
        })),
    };

    useEffect(() => {
        if (!messagesContainerRef.current) return;

        const el = messagesContainerRef.current;
        const atBottom =
            el.scrollHeight - el.scrollTop <= el.clientHeight + 10;

        setShowScrollDown(!atBottom);
    }, [selectedChannel, dummyMessages]);

    return (
        // <div className="h-[calc(100vh-100px)] flex flex-col border-dotted border-2 rounded-lg p-4 overflow-hidden">
        // <h2 className="text-xl font-semibold">Engage View</h2>

        <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="w-full"
        >
            {/* TOP TAB HEADERS */}

            <TabsList className="flex gap-2 p-1 bg-transparent rounded-lg">
                {TABS.map((tab) => (
                    <TabsTrigger
                        key={tab.key}
                        value={tab.key}
                        className={`
        px-4 py-4 text-sm font-medium rounded-md border transition-all
        ${activeTab === tab.key
                                ? "border-primary bg-primary/10 text-foreground"
                                : "border border-border bg-background text-muted-foreground hover:text-foreground"
                            }
      `}
                    >
                        {tab.label}
                    </TabsTrigger>
                ))}
            </TabsList>



            {/* CONTENT SECTION */}
            {/* CUSTOMER TAB */}
            <TabsContent
                value="customer"
                className="flex-1 h-full overflow-hidden"
            >
                {/* FULL HEIGHT container */}
                <div className="h-175 flex border rounded-xl p-4 bg-card">

                    {/* LEFT — Vertical Menu */}
                    <div className="w-48 flex flex-col items-start gap-4 pr-4 border-r">
                        <Button
                            variant="secondary"
                            className="w-fit bg-black-200 dark:bg-black-900/40 text-black-800 dark:text-black-200"
                        >
                            Gajanan Shinde
                        </Button>

                        <div
                            onClick={() => setSelectedChannel("sms")}
                            className={`
        w-full flex items-center gap-2 cursor-pointer px-3 py-2 rounded-md
        border 
        ${selectedChannel === "sms" ? "border-primary bg-transparent" : "border-transparent hover:bg-muted"}
    `}
                        >
                            <Image
                                src={Message}
                                // src="/my-icon.svg"
                                alt="My custom icon"
                                width={24} // Specify the desired width
                                height={24} // Specify the desired height
                            />
                            <p className="text-sm">SMS</p>
                        </div>

                        <div
                            onClick={() => setSelectedChannel("whatsapp")}
                            className={`
        w-full flex items-center gap-2 cursor-pointer px-3 py-2 rounded-md
        border
        ${selectedChannel === "whatsapp" ? "border-primary bg-transparent" : "border-transparent hover:bg-muted"}
    `}
                        >
                            <Image
                                src={whatsapp}
                                // src="/my-icon.svg"
                                alt="My custom icon"
                                width={26} // Specify the desired width
                                height={26} // Specify the desired height
                            />

                            <p className="text-sm">WhatsApp</p>
                        </div>

                        <div
                            onClick={() => setSelectedChannel("chat")}
                            className={`
        w-full flex items-center gap-2 cursor-pointer px-3 py-2 rounded-md
        border 
        ${selectedChannel === "chat" ? "border-primary bg-transparent" : "border-transparent hover:bg-muted"}
    `}
                        >
                            <Image
                                src={chat}
                                // src="/my-icon.svg"
                                alt="My custom icon"
                                width={30} // Specify the desired width
                                height={30} // Specify the desired height
                            />

                            <p className="text-sm">Chat</p>
                        </div>

                        <div
                            onClick={() => setSelectedChannel("video")}
                            className={`
        w-full flex items-center gap-2 cursor-pointer px-3 py-2 rounded-md
        border 
        ${selectedChannel === "video" ? "border-primary bg-transparent" : "border-transparent hover:bg-muted"}
    `}
                        >
                            <Image
                                src={facetime}
                                // src="/my-icon.svg"
                                alt="My custom icon"
                                width={26} // Specify the desired width
                                height={26} // Specify the desired height
                            />
                            <p className="text-sm">Video</p>
                        </div>

                    </div>

                    {/* RIGHT — CHAT AREA */}
                    <div className="flex-1 flex flex-col">
                        <div
                            ref={messagesContainerRef}
                            className="flex-1 overflow-y-auto space-y-4 py-2 pr-2 relative [&::-webkit-scrollbar]:hidden"
                            onScroll={(e) => {
                                const el = e.currentTarget;
                                const atBottom = el.scrollHeight - el.scrollTop <= el.clientHeight + 10;
                                setShowScrollDown(!atBottom);
                            }}
                        >
                            {dummyMessages[selectedChannel]?.map((m, idx) => (
                                <div
                                    key={idx}
                                    className={`flex ${m.fromMe ? "justify-end" : "justify-start ml-4"}`}
                                >
                                    <div className="max-w-[70%]">

                                        {/* NAME */}
                                        <p className={`text-xs mb-1 ${m.fromMe ? "text-right" : "text-left"}`}>
                                            {m.user}
                                        </p>

                                        {/* MESSAGE BUBBLE */}
                                        <div
                                            className={`
            p-3 rounded-lg
            ${selectedChannel === "sms"
                                                    ? m.fromMe
                                                        ? "bg-primary text-primary-foreground rounded-tr-lg rounded-bl-lg"
                                                        : "bg-muted dark:bg-zinc-800 rounded-tl-lg rounded-br-lg"
                                                    : selectedChannel === "whatsapp"
                                                        ? m.fromMe
                                                            ? "bg-primary text-primary-foreground rounded-tr-lg rounded-bl-lg"
                                                            : "bg-muted dark:bg-zinc-800 rounded-tl-lg rounded-br-lg"
                                                        : m.fromMe
                                                            ? "bg-primary text-primary-foreground rounded-tr-lg rounded-bl-lg"
                                                            : "bg-muted dark:bg-zinc-800 rounded-tl-lg rounded-br-lg"
                                                }
          `}
                                        >
                                            {m.text}
                                        </div>

                                    </div>
                                </div>
                            ))}
                        </div>
                        {showScrollDown && (
                            <button
                                onClick={scrollToBottom}
                                className="absolute left-1/2 -translate-x-1/2 bottom-45 
               bg-primary text-primary-foreground 
               px-3 py-1.5 rounded-full shadow-lg text-sm"
                            >
                                ↓
                            </button>
                        )}
                        <div id="messages-end" className="h-2" />
                        <div className="border-t border-border p-3 flex items-center gap-2">
                            <Input
                                placeholder="Enter message..."
                                // value={message}
                                // onChange={(e) => setMessage(e.target.value)}
                                className="flex-1 border-2 shadow-none focus-visible:ring-0"
                            // onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                            />
                            <Button variant="ghost" size="icon">📎</Button>
                            <Button variant="ghost" size="icon">➤</Button>
                            <Button variant="ghost" size="icon">💬</Button>

                        </div>
                    </div>


                </div>

            </TabsContent>



            {/* FIELD AGENT TAB */}
            <TabsContent value="agent" className="flex-1 h-full overflow-hidden"
            >
                {/* FULL HEIGHT container */}
                <div className="h-175 flex flex-col border rounded-xl p-4 bg-card">
                    <FieldAgentListChat></FieldAgentListChat>
                </div>
            </TabsContent>

            {/* NOTES TAB */}
            <TabsContent value="notes" className="flex-1 h-full overflow-hidden">
                <div className="h-175 flex flex-col border rounded-xl p-4 bg-card">
                    <p>Notes Content…</p>
                </div>
            </TabsContent>

            {/* BROADCAST TAB */}
            <TabsContent value="broadcast" className="flex-1 h-full overflow-hidden">
                <div className="h-175 flex flex-col border rounded-xl p-4 bg-card">
                    <p>Broadcast Content…</p>
                </div>
            </TabsContent>
        </Tabs>
        // </div>
    );
}
