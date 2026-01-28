"use client";

import * as React from "react";
import { Bell, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

interface NotificationsHeaderProps {
    searchQuery: string;
    onSearchChange: (query: string) => void;
}

export function NotificationsHeader({
    searchQuery,
    onSearchChange,
}: NotificationsHeaderProps) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-4 w-full py-2 px-1">
            {/* LEFT SIDE: Page Title */}
            <div className="flex items-center gap-3">
                <Bell className="w-6 h-6 text-primary flex-shrink-0" />
                <div>
                    <h2 className="text-xl font-semibold text-foreground">
                        Notification Settings
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Select the kinds of notifications you get about your activities and recommendations.
                    </p>
                </div>
            </div>

            {/* RIGHT SIDE: Search Bar */}
            <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    type="text"
                    placeholder="Search custom notifications..."
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className="pl-9 h-9"
                />
            </div>
        </div>
    );
}
