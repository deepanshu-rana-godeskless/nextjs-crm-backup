"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Edit, Trash2 } from "lucide-react";
import { deleteVisitRequest, deleteVisitResponse, VisitItem } from "../../types/visit";
import { getAvatarColor } from "../helper/visit-helpers";
import Link from "next/link";
import { TicketDetails } from "../../../tickets/[ticket_id]/types/ticket-details";
import { deleteVisit } from "../../services";
import { getTicketDetails } from "../../../tickets/[ticket_id]/services/";
import { toast } from "sonner";
import { authUtils } from "@/lib/auth-utils";
import { Checkbox } from "@/components/ui/checkbox";
import { formatToIST } from "@/lib/utils";


interface VisitStackViewProps {
    visits?: VisitItem[];
    ticket?: TicketDetails | null;
    loading?: boolean;
    error?: string | null;
    selectedVisits: number[];
    onSelectVisit: (id: number, checked: boolean) => void;
}

export default function VisitStackView({
    visits = [],
    ticket = null,
    loading = false,
    error = null,
    selectedVisits,
    onSelectVisit
}: VisitStackViewProps) {
    const handleTicketDeleted = (updatedList: any) => {
        window.location.reload();
    };
    function handleOnVisitDelete(id: number): void {
        const token = authUtils.getToken();
        if (!token) return;
        (async () => {
            try {
                const payload: deleteVisitRequest = {
                    visit_ids: [id],
                    ticket_id: ticket?.id || 0
                }
                const res: deleteVisitResponse = await deleteVisit(token, payload);
                if (res?.status) {
                    if (res.data?.[0]?.msg) {
                        toast.success(res.data[0].msg);
                    }
                    if (getTicketDetails && token && ticket?.id) {
                        const updated = await getTicketDetails(token, ticket?.id);
                        handleTicketDeleted?.(updated);
                    }
                } else {
                    let errMsg = "Failed to delete visits";
                    try {
                        if (res?.error?.message) {
                            const parsed = JSON.parse(res.error.message);
                            errMsg = parsed?.error?.msg || errMsg;
                        }
                    } catch (e) {
                        console.error("Error parsing message:", e);
                    }
                    toast.error(errMsg);
                }
            } catch (err) {
                toast.error("Error deleting visits");
            }
        })();


    }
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
                    : (<div className="flex flex-col space-y-4 overflow-y-auto h-full pr-2 pb-20">{visits.map((visit, index: number) => {
                        const checked = selectedVisits.includes(visit.id);
                        const agent = visit.assigned_user;
                        const agentInitial = agent?.full_name?.[0] || agent?.first_name?.[0] || "?";
                        const agentColor = getAvatarColor(agent?.full_name);
                        return (
                            <Card
                                key={visit.id}
                                className="flex flex-row flex-nowrap items-center justify-start gap-4 rounded-md p-4 bg-card shadow-sm hover:shadow-md transition border "
                            >

                                {/* Checkbox */}
                                <Checkbox
                                    checked={checked}
                                    onCheckedChange={(checked) => onSelectVisit(visit.id, checked === true)}
                                />
                                {/* 1️⃣ AGENT BLOCK (LEFT SIDE NOW) */}
                                <div className="flex flex-col items-start min-w-[60px] mr-2">
                                    <div
                                        className="h-9 w-9 rounded-full flex items-center justify-center text-xs font-semibold"
                                    >
                                        {agent?.profile_pic ? (
                                            <img
                                                src={agent.profile_pic}
                                                className="h-9 w-9 rounded-full object-cover"
                                                alt="Agent"
                                            />
                                        ) : (
                                            <div
                                                className={`h-9 w-9 rounded-full flex items-center justify-center text-xs font-semibold ${agentColor}`}
                                            >
                                                {agentInitial}
                                            </div>
                                        )}
                                    </div>

                                    <span className="text-xs font-semibold text-foreground mt-1 truncate max-w-[90px] text-center">
                                        {agent?.full_name || "Unassigned"}
                                    </span>

                                    <span className="text-[10px] text-foreground text-center">
                                        Field Agent
                                    </span>
                                </div>

                                {/* 2️⃣ VISIT DETAILS (NOW PLACED AFTER AGENT BLOCK) */}
                                <div className="flex flex-col flex-1 min-w-[250px] gap-1">
                                    <div className="flex items-center gap-2">
                                        <Link href={`/core/visits/${visit.id}`}>
                                            <span className="font-medium text-foreground cursor-pointer hover:underline">
                                                #{visit.id} – <b>{visit.name}</b>
                                            </span>
                                        </Link>
                                    </div>

                                    <span className="text-xs text-foreground font-normal">
                                        <b>Scheduled on:</b> {formatToIST(visit.scheduled_date)}
                                    </span>

                                    <span className="text-xs text-foreground font-normal">
                                        <b>Status:</b> {visit.status}
                                    </span>

                                    <span className="text-xs text-foreground font-normal">
                                        <b>Timing:</b> {formatToIST(visit.expected_start_time)} →
                                        {formatToIST(visit.expected_end_time)}
                                    </span>
                                </div>

                                {/* 4️⃣ ACTION BUTTONS (Rightmost) */}
                                <div className="flex items-center gap-2 ml-4">

                                    <button
                                        type="button"
                                        className="
                                            flex items-center justify-center
                                            h-8 w-8 rounded-md
                                            border border-border
                                            text-foreground
                                            hover:bg-accent hover:text-accent-foreground
                                            transition
                                        "
                                    >
                                        <Edit className="h-4 w-4" />
                                    </button>
                                    {visit.status == 'Open' && (

                                        <button
                                            type="button"
                                            className="
                                                flex items-center justify-center
                                                h-8 w-8 rounded-md
                                                border border-border
                                                text-red-600 dark:text-red-400
                                                hover:bg-red-100 dark:hover:bg-red-900
                                                transition
                                            "
                                            onClick={() => handleOnVisitDelete(visit.id)}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>)}
                                </div>

                            </Card>
                        );
                    })}
                    </div>)}
        </>
    );
}
