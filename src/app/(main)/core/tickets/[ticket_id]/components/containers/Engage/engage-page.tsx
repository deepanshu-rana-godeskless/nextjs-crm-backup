"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, StickyNote } from "lucide-react";
import EngageTabs from "./engage-view-outline";

export default function TwoPaneLayout() {
    const [collapsed, setCollapsed] = useState(false);

    return (
        <div className="flex h-200 w-full overflow-hidden gap-4 p-4 h">
            {/* LEFT SECTION — TABS */}
            <div
                className={cn(
                    "transition-all duration-300 h-full",
                    collapsed ? "w-full" : "w-[70%]",
                )}
            >
                <EngageTabs></EngageTabs>
            </div>

            {/* RIGHT SECTION — NOTES */}
            {/* RIGHT SECTION — NOTES */}
            <div
                className={cn(
                    "relative transition-all duration-300 h-full flex flex-col",
                    collapsed ? "w-14" : "w-[30%]",
                )}
            >
                {/* COLLAPSE / EXPAND BUTTON */}
                <button
                    onClick={() => setCollapsed(!collapsed)}
                    className="absolute -left-3 top-15 z-20 rounded-full bg-primary text-primary-foreground p-1 
               hover:opacity-90 shadow-lg transition"
                >
                    {collapsed ? (
                        <ChevronLeft className="h-4 w-4" />

                    ) : (
                        <ChevronRight className="h-4 w-4" />

                    )}
                </button>

                {/* NOTES TAB LABEL — SHOW ONLY WHEN NOT COLLAPSED */}
                {!collapsed && (
                    <Tabs defaultValue="customer" className="w-full items-center justify-center mb-2">
                        <TabsList className="flex gap-2 p-1 bg-transparent rounded-lg p-0 gap-2">
                            <TabsTrigger
                                value="customer"
                                className="px-4 py-4 text-sm font-medium rounded-md border transition-all
                         border-primary bg-primary/10 text-foreground"
                            >
                                Notes
                            </TabsTrigger>

                        </TabsList>

                        {/* Put all TabContent INSIDE the same Tabs so it only swaps the inner area */}
                        {/* <div className="mt-4">
                            <TabsContent value="customer" className="mt-0">
                                <span className="text-sm text-muted-foreground">
                                    Content for Customer tab goes here.
                                </span>
                            </TabsContent>


                        </div> */}
                    </Tabs>
                )}
                {/* COLLAPSED MINI-CARD (FULL HEIGHT) */}
                {collapsed && (
                    <div
                        onClick={() => setCollapsed(false)}
                        className="w-full h-full cursor-pointer rounded-xl bg-card shadow-md flex flex-col 
                 items-center justify-center gap-3 hover:bg-accent transition mt-10"
                    >
                        <StickyNote className="h-6 w-6" />
                        <div className="w-6 h-1 rounded bg-primary/70" />
                    </div>
                )}

                {/* EXPANDED FULL NOTES PANEL */}
                {!collapsed && (
                    <Card className="flex-1 rounded-xl shadow-md">
                        <CardContent className="h-full p-4 overflow-auto">
                            <textarea
                                placeholder="Write your notes here..."
                                className="w-full h-full p-3 rounded-md border dark:border-neutral-700 
                     bg-background dark:bg-neutral-900 resize-none"
                            ></textarea>
                        </CardContent>
                    </Card>
                )}
            </div>


        </div >
    );
}
