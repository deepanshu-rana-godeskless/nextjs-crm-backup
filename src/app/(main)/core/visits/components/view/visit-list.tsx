"use client";

import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Ticket } from "lucide-react";
import { formatToIST } from "@/lib/utils";
import { VisitItem, VisitListResponse } from "../../types/visit";
import { formatDateTime, AVATAR_COLORS, getAvatarColor, PRIORITY_STYLES } from "../helper/visit-helpers";
import { Button } from "@/components/ui/button";

// PRIORITY STYLES (same as ticket stack view)


interface VisitStackViewProps {
    visits?: VisitItem[];
    loading?: boolean;
    error?: string | null;
    selectedVisits: number[];
    onSelectVisit: (id: number, checked: boolean) => void;
}

export default function VisitStackView({
    visits = [],
    loading = false,
    error = null,
    selectedVisits,
    onSelectVisit
}: VisitStackViewProps) {
    return (
        <>
            {/* ❌ Error */}
            {error && (
                <Card>
                    <CardContent className="flex items-center justify-center h-48">
                        <p className="text-destructive font-medium text-center">
                            {error || "Failed to load visits"}
                        </p>
                    </CardContent>
                </Card>
            )}

            {/* LOADING STATE */}
            {loading
                ? Array.from({ length: 4 }).map((_, i) => (
                    <Card key={i} className="h-28 flex flex-col justify-center">
                        <CardContent className="flex items-center gap-4 h-full p-4">
                            <Skeleton className="h-12 w-12 rounded-full" />
                            <div className="flex-1 flex flex-col gap-2">
                                <Skeleton className="h-4 w-1/2 rounded" />
                                <Skeleton className="h-4 w-3/4 rounded" />
                            </div>
                        </CardContent>
                    </Card>
                ))
                : visits.length === 0
                    ? (
                        <div className="h-32 flex items-center justify-center text-muted-foreground">
                            No visits found
                        </div>
                    )
                    : (<div className="flex flex-col space-y-4">{visits.map((visit, index: number) => {
                        const checked = selectedVisits.includes(visit.id);
                        const priority = (visit.visit_priority ?? "low").toLowerCase();
                        const assigned = visit?.assigned_user;
                        const fullName = assigned?.full_name ?? "Unassigned";
                        const avatarInitial =
                            assigned?.first_name?.[0]?.toUpperCase() ??
                            fullName[0]?.toUpperCase() ??
                            "?";
                        const agent = visit.assigned_user;
                        const agentInitial = agent?.full_name?.[0] || agent?.first_name?.[0] || "?";
                        const agentColor = getAvatarColor(agent?.full_name);
                        // const avatarColor = getAvatarColor(fullName);

                        return (
                            <Card
                                key={visit.id}
                                className="flex flex-row flex-nowrap items-center justify-start gap-6 rounded-md p-4 bg-card shadow-sm hover:shadow-md transition border "
                            >

                                {/* Checkbox */}
                                <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={(e) =>
                                        onSelectVisit(visit.id, e.target.checked)
                                    }
                                    className="cursor-pointer mt-1"
                                />

                                {/* 2️⃣ VISIT DETAILS */}
                                <div className="flex flex-col flex-1 min-w-[250px] gap-1">
                                    <div className="flex items-center gap-2">
                                        {/* <span className="font-bold text-sm text-muted-foreground">
                                                #{visit.id}-{visit.name}
                                            </span>
                                            <span className="font-bold text-sm text-foreground truncate">
                                                {visit.name}
                                            </span> */}
                                        <span className="font-medium text-sm text-foreground">#{visit.id}-<b>{visit.name}</b></span>

                                    </div>

                                    <span className="text-xs text-muted-foreground">
                                        <b>Scheduled on:</b> {visit.scheduled_date}
                                    </span>

                                    <span className="text-xs text-muted-foreground">
                                        <b>Status:</b> {visit.status}
                                    </span>

                                    <span className="text-xs text-muted-foreground">
                                        <b>Timing:</b> {formatDateTime(visit.expected_start_time)} →
                                        {formatDateTime(visit.expected_end_time)}
                                    </span>
                                </div>

                                {/* 3️⃣ AGENT BLOCK (CENTER-RIGHT) */}
                                <div className="flex flex-col flex-1 items-start min-w-[90px]">
                                    <div
                                        className={`h-9 w-9 rounded-full flex items-center justify-center text-xs font-semibold ${agentColor}`}
                                    >
                                        {agent?.profile_pic ? (
                                            <img
                                                src={agent.profile_pic}
                                                className="h-8 w-8 rounded-full object-cover"
                                                alt="Agent"
                                            />
                                        ) : (
                                            <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold ${agentColor}`}>
                                                {agentInitial}
                                            </div>
                                        )}

                                    </div>

                                    <span className="text-xs font-medium text-foreground mt-1 truncate max-w-[80px] text-center">
                                        {agent?.full_name || "Unassigned"}
                                    </span>

                                    <span className="text-[10px] text-muted-foreground text-center">
                                        Field Agent
                                    </span>
                                </div>

                                {/* 4️⃣ ACTION BUTTONS (Rightmost) */}
                                <div className="flex items-center gap-2 ml-4">
                                    <Button size="icon" variant="ghost" title="Edit">
                                        edit
                                    </Button>
                                       { visit.status == 'Open' && (
                                    <Button size="icon" variant="ghost" title="Delete">
                                        trash
                                    </Button>)}
                                </div>

                            </Card>
                        );
                    })}
                    </div>)}
        </>
    );
}
