"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import clsx from "clsx";

type WorkOrder = {
    id: string;
    title: string;
    agent: string;
    type: string;
    messages: { from: string; text: string }[];
};

const WORK_ORDERS: WorkOrder[] = [
    {
        id: "WO-1001",
        title: "AC Repair at Baner",
        agent: "Rohan More",
        type: "open",
        messages: [
            { from: "Agent", text: "Hi" },
            { from: "System", text: "Hello." },
            { from: "Agent", text: "How Are You?" },
            { from: "System", text: "I am Fine.How about you!" },
            { from: "Agent", text: "I'm Good Actually, Do you have any issue in Baner?" },
            { from: "System", text: "Yes" },
            { from: "Agent", text: "Ok i'll Assign Agent to your area" },
            { from: "System", text: "Please upload images." },
            { from: "Agent", text: "Reached the site." },
            { from: "System", text: "Please upload images." },

        ],
    },
    {
        id: "WO-1002",
        title: "Lift Issue in Wakad",
        agent: "Priya Kale",
        type: "closed",
        messages: [
            { from: "Agent", text: "Hi" },
            { from: "System", text: "Hello." },
            { from: "Agent", text: "How Are You?" },
            { from: "System", text: "I am Fine.How about you!" },
            { from: "Agent", text: "I'm Good Actually, Do you have any issue in Baner?" },
            { from: "System", text: "Yes" },
            { from: "Agent", text: "Ok i'll Assign Agent to your area" },
            { from: "System", text: "Inspection started." },
        ],
    },
    {
        id: "WO-1003",
        title: "Water Leakage Kothrud",
        agent: "Vikas Patil",
        type: "open",
        messages: [
            { from: "Agent", text: "Hi" },
            { from: "System", text: "Hello." },
            { from: "Agent", text: "How Are You?" },
            { from: "System", text: "I am Fine.How about you!" },
            { from: "Agent", text: "I'm Good Actually, Do you have any issue in Baner?" },
            { from: "System", text: "Yes" },
            { from: "Agent", text: "Ok i'll Assign Agent to your area" },
            { from: "System", text: "Inspection started." },
            { from: "Agent", text: "Source identified." },
        ],
    },
    {
        id: "WO-1004",
        title: "Electrical Issue in Hinjewadi",
        agent: "Amit Sharma",
        type: "closed",
        messages: [
            { from: "Agent", text: "Hi" },
            { from: "System", text: "Hello." },
            { from: "Agent", text: "How Are You?" },
            { from: "System", text: "I am Fine.How about you!" },
            { from: "Agent", text: "I'm Good Actually, Do you have any issue in Baner?" },
            { from: "System", text: "Yes" },
            { from: "Agent", text: "Ok i'll Assign Agent to your area" },
            { from: "System", text: "Inspection started." },
            { from: "Agent", text: "Circuit breaker replaced." },
        ],
    },
    {
        id: "WO-1005",
        title: "Plumbing Repair in Viman Nagar",
        agent: "Sneha Desai",
        type: "open",
        messages: [
            { from: "Agent", text: "Hi" },
            { from: "System", text: "Hello." },
            { from: "Agent", text: "How Are You?" },
            { from: "System", text: "I am Fine.How about you!" },
            { from: "Agent", text: "I'm Good Actually, Do you have any issue in Baner?" },
            { from: "System", text: "Yes" },
            { from: "Agent", text: "Ok i'll Assign Agent to your area" },
            { from: "System", text: "Inspection started." },
            { from: "Agent", text: "Circuit breaker replaced." },
        ],
    },
    {
        id: "WO-1006",
        title: "Door Lock Replacement in Magarpatta",
        agent: "Rajesh Kumar",
        type: "open",
        messages: [
            { from: "Agent", text: "Hi" },
            { from: "System", text: "Hello." },
            { from: "Agent", text: "How Are You?" },
            { from: "System", text: "I am Fine.How about you!" },
            { from: "Agent", text: "I'm Good Actually, Do you have any issue in Baner?" },
            { from: "System", text: "Yes" },
            { from: "Agent", text: "Ok i'll Assign Agent to your area" },
            { from: "System", text: "Inspection started." },
            { from: "Agent", text: "Lock installed successfully." },
        ],
    },
    {
        id: "WO-1007",
        title: "Carpet Cleaning in Baner",
        agent: "Anjali Singh",
        type: "closed",
        messages: [
            { from: "Agent", text: "Hi" },
            { from: "System", text: "Hello." },
            { from: "Agent", text: "How Are You?" },
            { from: "System", text: "I am Fine.How about you!" },
            { from: "Agent", text: "I'm Good Actually, Do you have any issue in Baner?" },
            { from: "System", text: "Yes" },
            { from: "Agent", text: "Ok i'll Assign Agent to your area" },
            { from: "System", text: "Inspection started." },
            { from: "Agent", text: "Circuit breaker replaced." },
        ],
    },
    {
        id: "WO-1008",
        title: "Wall Paint in Kalyani Nagar",
        agent: "Sanjay Reddy",
        type: "open",
        messages: [
            { from: "Agent", text: "Hi" },
            { from: "System", text: "Hello." },
            { from: "Agent", text: "How Are You?" },
            { from: "System", text: "I am Fine.How about you!" },
            { from: "Agent", text: "I'm Good Actually, Do you have any issue in Baner?" },
            { from: "System", text: "Yes" },
            { from: "Agent", text: "Ok i'll Assign Agent to your area" },
            { from: "System", text: "Inspection started." },
            { from: "Agent", text: "First coat applied." },
        ],
    },
    {
        id: "WO-1009",
        title: "Glass Repair in Senapati Bapat Road",
        agent: "Monica Gupta",
        type: "open",
        messages: [{ from: "Agent", text: "Circuit breaker replaced." }],
    },
    {
        id: "WO-1010",
        title: "Kitchen Installation in Aundh",
        agent: "Harish Patel",
        type: "closed",
        messages: [
            { from: "Agent", text: "Cabinets mounted." },
        ],
    },
];

export default function FieldAgentListChat() {
    const [selectedWorkOrder, setSelectedWorkOrder] = useState<WorkOrder | null>(null);
    const [message, setMessage] = useState("");
    const [filterType, setFilterType] = useState("open");
    const filteredOrders = WORK_ORDERS.filter((wo) => {
        if (filterType === "all") return true;
        return wo.type === filterType;
    });

    const sendMessage = () => {
        if (!selectedWorkOrder || !message.trim()) return;

        const updated = {
            ...selectedWorkOrder,
            messages: [...selectedWorkOrder.messages, { from: "You", text: message }],
        };

        setSelectedWorkOrder(updated);
        setMessage("");
    };

    return (

        <div className="flex h-150 bg-background">

            {/* SIDEBAR */}
            <div className="w-72 border-r border-border bg-muted/30 flex flex-col">
                <div className="px-4 py-3 font-semibold text-lg border-b border-border">
                    Work Orders
                </div>
                <div className="flex gap-2 px-4 py-2 border-b border-border">
                    <button
                        onClick={() => setFilterType("open")}
                        className={clsx(
                            "px-4 py-1.5 text-sm rounded-full border transition",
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
                            "px-4 py-1.5 text-sm rounded-full border transition",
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
                            "px-4 py-1.5 text-sm rounded-full border transition",
                            filterType === "all"
                                ? "bg-primary text-primary-foreground border-primary"
                                : "bg-transparent border-border hover:bg-muted"
                        )}
                    >
                        All
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto">
                    {filteredOrders.map((wo) => (
                        <div
                            key={wo.id}
                            onClick={() => setSelectedWorkOrder(wo)}
                            className={clsx(
                                "px-4 py-3 cursor-pointer border-b border-border",
                                "hover:bg-muted transition-all",
                                selectedWorkOrder?.id === wo.id && "bg-muted font-semibold"
                            )}
                        >
                            <div className="text-sm">{wo.agent}</div>
                            <div className="text-xs text-muted-foreground">
                                Work Order: #{wo.id} {wo.title}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* CHAT SECTION */}

            <div className="flex-1 flex flex-col h-150" >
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
                <div className="flex-1 overflow-y-auto p-4 space-y-3 [&::-webkit-scrollbar]:hidden">
                    {!selectedWorkOrder && (
                        <p className="text-center mt-10 text-muted-foreground">
                            Select a Work Order to view its chat
                        </p>
                    )}

                    {selectedWorkOrder?.messages.map((msg, index) => (
                        <div
                            key={index}
                            className={clsx(
                                "flex flex-col w-full",
                                msg.from === "System" ? "items-end" : "items-start"
                            )}
                        >
                            <span className="text-xs text-muted-foreground mb-1">{msg.from}</span>

                            <div
                                className={clsx(
                                    "px-3 py-2 rounded-lg w-fit max-w-[70%]",
                                    msg.from === "System"
                                        ? "bg-primary text-primary-foreground rounded-tr-lg rounded-bl-lg"
                                        : "bg-muted dark:bg-zinc-800 rounded-tl-lg rounded-br-lg"
                                )}
                            >
                                {msg.text}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Chat Input */}
                {selectedWorkOrder && (
                    //   <div className="border-t border-border p-3 flex items-center gap-2">
                    //     <Button variant="ghost" size="icon">
                    //       <Paperclip className="h-5 w-5" />
                    //     </Button>

                    //     <Input
                    //       placeholder="Enter message..."
                    //       value={message}
                    //       onChange={(e) => setMessage(e.target.value)}
                    //       className="flex-1"
                    //       onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                    //     />

                    //     <Button variant="ghost" size="icon">
                    //       <MoreVertical className="h-5 w-5" />
                    //     </Button>

                    //     <Button onClick={sendMessage} size="icon">
                    //       <Send className="h-5 w-5" />
                    //     </Button>
                    //   </div>
                    <div className="border-t border-border p-3 flex items-center gap-2">
                        <Input
                            placeholder="Enter message..."
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            className="flex-1 border-2 shadow-none focus-visible:ring-0"
                            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                        />
                        <Button variant="ghost" size="icon">📎</Button>
                        <Button variant="ghost" size="icon">➤</Button>
                        <Button variant="ghost" size="icon">💬</Button>
                    </div>
                )}
            </div>
        </div>
    );
}
