"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, StickyNote } from "lucide-react";
import EngageViewTabs from "./engage-view-tabs";
import NotesList from "./notes-tab";
import { TicketDetails } from "../../../types/ticket-details";

export default function TwoPaneLayout({ ticket }: { ticket: TicketDetails | null }) {
    const [collapsed, setCollapsed] = useState(false);


    return (
        <div className="flex h-[100vh] w-full gap-4 p-4 overflow-hidden">
            {/* LEFT SECTION */}
            <div
                className={cn(
                    "transition-all duration-300 h-full",
                    collapsed ? "w-full" : "w-[70%]",
                )}
            >
                <EngageViewTabs ticket={ticket} />
            </div>

            {/* RIGHT SECTION – FIXED HEIGHT */}
            <div
                className={cn(
                    "relative transition-all duration-300 h-full flex flex-col",
                    collapsed ? "w-14" : "w-[30%]",
                )}
            >
                <NotesList collapsed={collapsed} setCollapsed={setCollapsed} ticket={ticket} />
            </div>
        </div>
    );
}