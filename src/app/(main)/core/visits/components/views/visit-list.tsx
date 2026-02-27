"use client";
import React, { useEffect, useState, useMemo, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronDown, Edit, Trash2, ChevronUp } from "lucide-react";
import { Badge } from "@/components/ui/badge"
import { deleteVisitRequest, deleteVisitResponse, VisitItem } from "../../types/visit";
import { getAvatarColor } from "../helper/visit-helpers";
import Link from "next/link";
import { TicketDetails, Visit } from "../../../tickets/[ticket_id]/types/ticket-details";
import { deleteVisit } from "../../services/";
import { fetchActivities, fetchVisitDetails, getPreferredUsers, getTicketDetails, reassignApproval, rfcApproval, rescheduleApproval } from "../../../tickets/[ticket_id]/services/";
import { toast } from "sonner";
import { authUtils } from "@/lib/auth-utils";
import { Checkbox } from "@/components/ui/checkbox";
import { formatToISTDateShort, getUserTimezone } from "@/lib/utils";
import { getVisitStatusConfig } from "../../../../../../lib/utils";
import { CheckCircle, XCircle } from "lucide-react";

import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { getPlansConfigFromCookie } from "../../../tickets/[ticket_id]/lib/ticket-details-utils";
import Flex from "antd/es/flex";
import { Timeline, TimelineProps, Typography, Button as TimeLineButton } from "antd";
import { getCrmType } from "../../../tickets/lib/ticket-utils";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

const styles: TimelineProps['styles'] = {
    itemIcon: {
        borderColor: '#A294F9',
    },

    itemContent: {
        marginBottom: "0px",
        paddingBottom: "12px",
    },

    itemRail: {
        backgroundColor: '#ffffff',
        width: "2px",
    },
};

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
    const plansConfig = React.useMemo(() => getPlansConfigFromCookie(), []);
    const [openVisitId, setOpenVisitId] = useState<number | null>(null);
    const [preferredUsers, setPreferredUsers] = useState<any[]>([]);
    const [loadingPreferredUsers, setLoadingPreferredUsers] = useState(false);
    const [preferredDialogOpen, setPreferredDialogOpen] = useState(false);
    const fetchedVisitIds = useRef(new Set<number>());
    const [viewActivity, setViewActivity] = useState<any>([]);
    const [loadingActivities, setLoadingActivities] = useState(false);
    const [activitiesDialogOpen, setActivitiesDialogOpen] = useState(false);
    const [closureRemarks, setClosureRemarks] = useState<Record<number, string>>({});
    const [isReassignLoading, setIsReassignLoading] = useState(false);
    const [isRescheduleLoading, setIsRescheduleLoading] = useState(false);
    const [isRfcLoading, setIsRfcLoading] = useState(false);
    const token = authUtils.getToken();
    const crmType = getCrmType();

    const PRIORITY_STYLES = {
        low: {
            badge: "bg-green-100 dark:bg-green-800/60 border border-green-200 dark:border-green-700",
            dot: "bg-green-400 dark:bg-green-300",
            text: "text-green-900 dark:text-green-100 font-semibold",
        },
        medium: {
            badge: "bg-yellow-100 dark:bg-yellow-700/60 border border-yellow-200 dark:border-yellow-600",
            dot: "bg-yellow-400 dark:bg-yellow-200",
            text: "text-yellow-900 dark:text-yellow-100 font-semibold",
        },
        high: {
            badge: "bg-red-100 dark:bg-red-800/60 border border-red-200 dark:border-red-700",
            dot: "bg-red-400 dark:bg-red-300",
            text: "text-red-900 dark:text-red-100 font-semibold",
        },
        urgent: {
            badge: "bg-pink-200 dark:bg-pink-900/80 border border-pink-300 dark:border-pink-800",
            dot: "bg-pink-500 dark:bg-pink-300",
            text: "text-pink-900 dark:text-pink-100 font-semibold",
        },
        critical: {
            badge: "bg-red-200 dark:bg-red-900/80 border border-red-300 dark:border-red-800",
            dot: "bg-red-600 dark:bg-red-400",
            text: "text-red-900 dark:text-red-100 font-semibold",
        },
    };

    async function handleViewPreferredUsers(visitId: number) {
        try {
            setLoadingPreferredUsers(true);
            setPreferredDialogOpen(true);

            const response = await getPreferredUsers(token ?? "", visitId);
            console.log("Preferred Users Response:", response);
            if (response.status && response.data) {
                setPreferredUsers(response.data || []);
            } else {
            }

        } catch (error) {
            console.error("Failed to fetch preferred users", error);
        } finally {
            setLoadingPreferredUsers(false);
        }
    }
    async function handleViewActivities(visitId: number) {
        try {
            setLoadingActivities(true);
            setActivitiesDialogOpen(true);
            const payload = {
                visit_id: visitId
            };
            const response = await fetchActivities(token ?? "", payload);
            console.log("Activities Response:", response);
            if (response.status && response.data?.[0]) {
                setViewActivity(response?.data?.[0]?.visit_note || []);
            } else {
            }

        } catch (error) {
            console.error("Failed to fetch preferred users", error);
        } finally {
            setLoadingActivities(false);
        }
    }
    const handleTicketDeleted = (updatedList: any) => {
        window.location.reload();
    };

    function handleOnVisitDelete(id: number): void {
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
                        handleTicketDeleted(updated);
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

    function rfcCall(visitId: number, rfc_id: number, status: number, remark: string, isAccept: boolean): void {
        if (!token) return;
        (async () => {
            try {
                setIsRfcLoading(true)
                const payload: any = {
                    post_work_order_completion: false,
                    ...(isAccept && { remark: remark }),
                    rfc_id: rfc_id,
                    status: status,
                    visit_id: visitId || 0
                }
                const res: any = await rfcApproval(token, payload);
                if (res?.status) {

                    if (res.data?.[0]?.msg) {
                        toast.success(res.data[0].msg);
                        setIsRfcLoading(false);
                    }

                } else {
                    let errMsg = "Failed to delete visits";
                    setIsRfcLoading(false);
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
                setIsRfcLoading(false);
                toast.error("Error deleting visits");
            }
        })();
    }
    function reassignCall(visitId: number, id: number, status: number, remark: string, isAccept: boolean): void {
        if (!token) return;
        (async () => {
            setIsReassignLoading(true);
            try {
                const payload: any = {
                    id: id,
                    accept_reject: status,
                    local_timezone: getUserTimezone(),
                    visit_id: visitId || 0
                }
                const res: any = await reassignApproval(token, payload);
                if (res?.status) {
                    if (res.data?.[0]?.msg) {
                        toast.success(res.data[0].msg);
                    }

                } else {
                    let errMsg = "Failed to delete visits";
                    setIsReassignLoading(false);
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
                setIsReassignLoading(false);
            }
        })();
    }
    function rescheduleCall(visitId: number, id: number, status: number, remark: string, isAccept: boolean): void {
        if (!token) return;
        (async () => {
            try {
                setIsRescheduleLoading(true);
                const payload: any = {
                    id: id,
                    accept_reject: status,
                    local_timezone: getUserTimezone(),
                    visit_id: visitId || 0
                }
                const res: any = await rescheduleApproval(token, payload);
                if (res?.status) {
                    if (res.data?.[0]?.msg) {
                        toast.success(res.data[0].msg);
                    }
                    setIsRescheduleLoading(false)
                } else {
                    let errMsg = "Failed to delete visits";
                    setIsRescheduleLoading(false)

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
                setIsRescheduleLoading(false)
                toast.error("Error deleting visits");
            }
        })();
    }
    const handleAcceptClosure = (visitId: number, rfc_id: number) => {
        const remark = closureRemarks[visitId] || "";
        rfcCall(visitId, rfc_id, 1, remark, true);
    };

    const handleRejectClosure = (visitId: number, rfc_id: number) => {
        const remark = closureRemarks[visitId] || "";
        rfcCall(visitId, rfc_id, 2, remark, false);
    };
    const handleAcceptReschedule = (visitId: number, id: number) => {
        const remark = closureRemarks[visitId] || "";
        rescheduleCall(visitId, id, 1, remark, true);
    };

    const handleRejectReschedule = (visitId: number, id: number) => {
        const remark = closureRemarks[visitId] || "";
        rescheduleCall(visitId, id, 2, remark, false);
    };

    const handleAcceptReassign = (visitId: number, id: number) => {
        const remark = closureRemarks[visitId] || "";
        reassignCall(visitId, id, 1, remark, true);
    };

    const handleRejectReassign = (visitId: number, id: number) => {
        const remark = closureRemarks[visitId] || "";
        reassignCall(visitId, id, 2, remark, false);
    };


    const toggleVisit = (id: number) => {
        setOpenVisitId(prev => prev === id ? null : id);
    };

    function getPlainTextFromHtml(html: string) {
        if (typeof window === "undefined") return "";
        const div = document.createElement("div");
        div.innerHTML = html;
        return div.textContent || div.innerText || "";
    }
    const isPreferredUsers = plansConfig?.features.scheduling.is_preferred_users;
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

            {/* ⏳ Loading */}
            {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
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
            ) : visits.length === 0 ? (
                <div className="h-32 flex items-center justify-center text-muted-foreground">
                    No visits found
                </div>
            ) : (
                <div className="flex flex-col space-y-4 overflow-y-auto h-full pr-2 pb-20">
                    {visits.map((visit) => {
                        const checked = selectedVisits.includes(visit.id);
                        const agent = visit.assigned_user;
                        const agentInitial =
                            agent?.full_name?.[0] || agent?.first_name?.[0] || "?";
                        const agentColor = getAvatarColor(agent?.full_name);
                        const isOpen = openVisitId === visit.id;
                        const statusConfig = getVisitStatusConfig(visit.status);
                        const priorityStyle = PRIORITY_STYLES[(visit.visit_priority ?? "low").toLowerCase() as keyof typeof PRIORITY_STYLES] ?? PRIORITY_STYLES.low;
                        const isDisabled =
                            ticket?.ticket_type === "Asset Replenish" ||
                            visit.visit_type === "Transfer" ||
                            visit.visit_type === "Drop";

                        const disabledMessage =
                            (ticket?.ticket_type === "Asset Replenish" ||
                                visit.visit_type === "Transfer" ||
                                visit.visit_type === "Drop") ? "Editing is disabled for Inventory Visit" : "";

                        return (
                            <Card key={visit.id} className="flex flex-col rounded-md bg-card shadow-sm hover:shadow-md transition border">
                                {/* 🔹 Main Row */}
                                <CardContent className="flex flex-row items-center gap-4 p-4">
                                    {/* Checkbox */}
                                    <Checkbox
                                        checked={checked}
                                        onCheckedChange={(checked) =>
                                            onSelectVisit(visit.id, checked === true)
                                        }
                                    />

                                    {/* Agent */}
                                    <div className="flex flex-col items-start min-w-[60px] mr-2">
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

                                        <span className="text-xs font-semibold mt-1 truncate max-w-[90px]">
                                            {agent?.full_name || "Unassigned"}
                                        </span>
                                        <span className="text-[10px]">Field Agent</span>
                                    </div>

                                    {/* Visit Info */}
                                    <div className="flex flex-col flex-1 gap-1 min-w-[250px]">
                                        <div
                                            className="inline-flex items-center gap-1 font-medium "
                                        >
                                            <span>
                                                #{visit.id} – <b>{visit.name}</b>
                                            </span>
                                            <span className={`inline-flex items-center gap-2 px-2 py-0.5 rounded-sm text-xs ${statusConfig.className}`}>
                                                {visit.status?.charAt(0).toUpperCase() + visit.status?.slice(1)}
                                            </span>
                                        </div>

                                        <span className="text-xs">
                                            <b>Scheduled on:</b>{" "}
                                            {formatToISTDateShort(visit.scheduled_date)}
                                        </span>
                                        {visit.description && (
                                            viewVisitDescription(visit.description)
                                        )}
                                        <div className="text-xs">
                                            <b>Timing:</b>{" "}
                                            {formatToISTDateShort(visit.expected_start_time)} →{" "}
                                            {formatToISTDateShort(visit.expected_end_time)}
                                        </div>
                                        {visit.status === "Reschedule" && (<> <div className="flex items-center gap-2">
                                            <span className="text-xs animate-blink">
                                                <b>
                                                    {visit.assigned_user?.full_name} has requested to reschedule the visit
                                                </b>
                                            </span>
                                            <button onClick={() => handleAcceptReschedule(visit.id, visit?.reshedule_detail?.[0]?.id)} disabled={isRescheduleLoading}>
                                                <CheckCircle
                                                    className="h-5 w-5 cursor-pointer text-green-600 hover:text-green-700"
                                                />
                                            </button>
                                            <button onClick={() => handleRejectReschedule(visit.id, visit?.reshedule_detail?.[0]?.id)} disabled={isRescheduleLoading}>
                                                <XCircle
                                                    className="h-5 w-5 cursor-pointer text-red-600 hover:text-red-700"
                                                />
                                            </button>
                                        </div></>)}
                                        {visit.status === "Reassign" && (<> <div className="flex items-center gap-2">
                                            <span className="text-xs animate-blink">
                                                <b>
                                                    {visit.assigned_user?.full_name} has requested to reassign the visit
                                                </b>
                                            </span>
                                            <button onClick={() => handleAcceptReassign(visit.id, visit?.reassign_detail?.[0]?.id)} disabled={isReassignLoading} >
                                                <CheckCircle
                                                    className="h-5 w-5 cursor-pointer text-green-600 hover:text-green-700"
                                                />
                                            </button>
                                            <button onClick={() => handleRejectReassign(visit.id, visit?.reassign_detail?.[0]?.id)} disabled={isReassignLoading}>

                                                <XCircle
                                                    className="h-5 w-5 cursor-pointer text-red-600 hover:text-red-700"
                                                />
                                            </button>
                                        </div></>)}
                                        {visit.status === "Closure" && (<>
                                            <div className="mt-1">
                                                <div className="flex items-center gap-2">
                                                    <span className="inline-block text-xs animate-blink pointer-events-none">
                                                        {visit.assigned_user?.full_name} has requested approval for the work closure
                                                    </span>
                                                    <button onClick={() => handleAcceptClosure(visit.id, visit?.rfc_id)} disabled={isRfcLoading}>
                                                        <CheckCircle
                                                            className="h-5 w-5 cursor-pointer text-green-600 hover:text-green-700"
                                                        />
                                                    </button>
                                                    <button onClick={() => handleRejectClosure(visit.id, visit?.rfc_id)} disabled={isRfcLoading}>
                                                        <XCircle
                                                            className="h-5 w-5 cursor-pointer text-red-600 hover:text-red-700"
                                                        />
                                                    </button>
                                                </div>

                                                <textarea
                                                    rows={2}
                                                    placeholder="Add remark (optional)"
                                                    value={closureRemarks[visit.id] || ""}
                                                    onChange={(e) =>
                                                        setClosureRemarks((prev) => ({
                                                            ...prev,
                                                            [visit.id]: e.target.value,
                                                        }))
                                                    }
                                                    className="mt-1 w-full resize-none rounded-md border border-slate-300 p-2 text-xs focus:border-blue-500 focus:outline-none"
                                                />
                                            </div>


                                        </>
                                        )}


                                        <div
                                            className={`overflow-hidden transition-all duration-100 ease-in-out ${isOpen ? 'max-h-40 opacity-100 flex flex-col flex-1 gap-1' : 'max-h-0 opacity-0'
                                                }`}
                                        >
                                            {visit.longitude ?
                                                <div className="text-xs">
                                                    <b>Latitude:</b> {visit.latitude}
                                                </div> : <></>}
                                            {visit.longitude ? <div className="text-xs">
                                                <b>Longitude:</b> {visit.longitude}
                                            </div> : <></>}

                                            {visit.part_required?.length ? (viewAssociateAssets(visit.part_required)) : <><div className="text-xs">
                                                <b>Associated Assets:</b> -
                                            </div></>}
                                            {visit?.status == "Open" && isPreferredUsers == 1 && (!visit.assigned_user || !visit.accept_reject_flag) ? (
                                                <div className="text-xs space-y-1">
                                                    {viewPreferredUsers(visit)}
                                                </div>
                                            ) : (
                                                <></>
                                            )}

                                            {(viewActivities(visit))}

                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex items-center gap-2">
                                        {crmType === "GoDeskless" && (
                                            <>
                                                <TooltipProvider>
                                                    <Tooltip>
                                                        <TooltipTrigger asChild>
                                                            <span className="inline-block">
                                                                <button
                                                                    type="button"
                                                                    disabled={isDisabled}
                                                                    className={`
                                                                        flex items-center justify-center
                                                                        h-8 w-8 rounded-md
                                                                        border border-border
                                                                        transition
                                                                        ${isDisabled
                                                                            ? "cursor-not-allowed opacity-50"
                                                                            : "text-foreground hover:bg-accent hover:text-accent-foreground"
                                                                        }
                                                                     `}
                                                                >
                                                                    <Edit className="h-4 w-4" />
                                                                </button>
                                                            </span>
                                                        </TooltipTrigger>

                                                        {isDisabled && (
                                                            <TooltipContent>
                                                                <p className="text-sm">{disabledMessage}</p>
                                                            </TooltipContent>
                                                        )}
                                                    </Tooltip>
                                                </TooltipProvider>


                                                {visit.status === "Open" && (
                                                    <button
                                                        type="button"
                                                        className="
                                        flex items-center justify-center
                                        h-8 w-8 rounded-md
                                        border border-border
                                        text-red-600 dark:text-red-400
                                        hover:bg-red-100 dark:hover:bg-red-900
                                        transition"
                                                        onClick={() => handleOnVisitDelete(visit.id)}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                )}
                                            </>
                                        )}

                                        {/* Toggle Button */}
                                        <button
                                            type="button"
                                            className="h-8 w-8 border rounded-md flex items-center justify-center hover:bg-accent transition"
                                            onClick={() => toggleVisit(visit.id)}
                                        >
                                            {isOpen ? (
                                                <ChevronUp className="h-4 w-4 transition-transform duration-200" />
                                            ) : (
                                                <ChevronDown className="h-4 w-4 transition-transform duration-200" />
                                            )}
                                        </button>
                                    </div>
                                </CardContent>

                                {/* 🔽 Expanded Content */}

                            </Card>
                        );
                    })}
                </div>
            )}
        </>
    );

    function viewVisitDescription(description: string) {
        const plainText = getPlainTextFromHtml(description);
        const isLong = plainText.length > 60;
        const previewText = isLong
            ? plainText.slice(0, 60)
            : plainText;

        return (
            <>
                {description && (
                    <div className="text-xs flex items-start gap-1">
                        <b>Description:</b>

                        {/* Preview text ONLY */}
                        <span className="max-w-[450px] inline-block">
                            {previewText}
                        </span>

                        {/* Show more only if >100 chars */}
                        {isLong && (
                            <Popover>
                                <PopoverTrigger asChild>
                                    <button className="text-primary underline ml-1 cursor-pointer hover:text-primary/80">
                                        show more
                                    </button>
                                </PopoverTrigger>

                                <PopoverContent
                                    className="w-[400px] max-h-[300px] overflow-y-auto text-sm"
                                    side="bottom"
                                    align="start"
                                >
                                    {/* FULL HTML HERE */}
                                    <div
                                        className="prose prose-sm max-w-none"
                                        dangerouslySetInnerHTML={{
                                            __html: description,
                                        }}
                                    />
                                </PopoverContent>
                            </Popover>

                        )}
                    </div>)}
            </>
        );
    }


    function viewAssociateAssets(assets: any[]) {
        return (
            (
                <div className="text-xs">
                    <b>Associated Assets:</b>

                    <Dialog>
                        <DialogTrigger asChild>
                            <button className="ml-1 text-primary underline cursor-pointer hover:text-primary/80">
                                click here
                            </button>
                        </DialogTrigger>

                        <DialogContent className="sm:max-w-3xl w-full max-h-[85vh] overflow-y-auto">
                            <DialogHeader>
                                <DialogTitle>Associated Assets</DialogTitle>
                            </DialogHeader>

                            {/* Table */}
                            <div className="border rounded-md overflow-x-auto">
                                <table className="w-full table-fixed text-sm">
                                    <thead className="bg-muted">
                                        <tr>
                                            <th className="p-3 text-left">Name</th>
                                            <th className="p-3 text-left">Serial No.</th>
                                            <th className="p-3 w-[20%] text-left">Asset Type</th>
                                            <th className="p-3 w-[20%] text-left hidden md:table-cell">
                                                Parent Asset Type
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {assets.map((asset: any) => (
                                            <tr key={asset.id} className="border-t">

                                                {/* Name */}
                                                <td className="p-3 align-top">
                                                    <div className="flex flex-col gap-1">
                                                        <span className="break-words whitespace-normal">
                                                            {asset.name}
                                                        </span>
                                                    </div>
                                                </td>

                                                {/* Serial No */}
                                                <td className="p-3 align-top">
                                                    <div className="flex flex-col gap-1">
                                                        <span className="break-words">
                                                            {asset.serial_no}
                                                        </span>
                                                    </div>
                                                </td>

                                                {/* Asset Type */}
                                                <td className="p-3 align-top">
                                                    <div className="flex flex-col gap-1">
                                                        <span>{asset.inv_type}</span>
                                                    </div>
                                                </td>

                                                {/* Parent Asset Type */}
                                                <td className="p-3 align-top hidden md:table-cell">
                                                    <div className="flex flex-col gap-1">
                                                        <span>{asset.parent_inv_type}</span>
                                                    </div>
                                                </td>

                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                        </DialogContent>
                    </Dialog>
                </div>
            )
        );
    }
    function viewPreferredUsers(visit: any) {
        const visitId = visit.id;
        return (
            (
                <div className="text-xs">
                    <b>Preferred User:</b>

                    <Dialog>
                        <DialogTrigger asChild>
                            <button className="ml-1 text-primary underline cursor-pointer hover:text-primary/80"
                                onClick={() => handleViewPreferredUsers(visitId)}>
                                click here
                            </button>
                        </DialogTrigger>

                        <DialogContent className="sm:max-w-3xl w-full max-h-[85vh] overflow-y-auto">
                            <DialogHeader>
                                <DialogTitle>Preferred User</DialogTitle>
                            </DialogHeader>

                            {/* Table */}
                            <div className="border rounded-md overflow-x-auto">
                                <table className="w-full table-fixed text-sm">
                                    <thead className="bg-muted">
                                        <tr>
                                            <th className="p-3 w-[20%] text-left">No.</th>
                                            <th className="p-3 text-left">Name</th>
                                            <th className="p-3 text-left">Email</th>

                                        </tr>
                                    </thead>

                                    <tbody>
                                        {preferredUsers.length > 0 ? (preferredUsers.map((user: any, index) => (
                                            <tr key={user.id} className="border-t">
                                                <td className="p-3 align-top">
                                                    <div className="flex flex-col gap-1">
                                                        <span>{index + 1}</span>
                                                    </div>
                                                </td>
                                                <td className="p-3 align-top">
                                                    <div className="flex flex-col gap-1">
                                                        <span className="break-words whitespace-normal">
                                                            {user.user.full_name ?? visit.assigned_user?.full_name}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td className="p-3 align-top">
                                                    <div className="flex flex-col gap-1">
                                                        <span className="break-words">
                                                            {user.user.email ?? visit.assigned_user?.email}
                                                        </span>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))) : visit ? (
                                            <tr key={visit.id} className="border-t">
                                                <td className="p-3 align-top">
                                                    <div className="flex flex-col gap-1">
                                                        <span>1</span>
                                                    </div>
                                                </td>
                                                <td className="p-3 align-top">
                                                    <div className="flex flex-col gap-1">
                                                        <span className="break-words whitespace-normal">
                                                            {visit.assigned_user?.full_name}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td className="p-3 align-top">
                                                    <div className="flex flex-col gap-1">
                                                        <span className="break-words">
                                                            {visit.assigned_user?.email}
                                                        </span>
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : null}

                                    </tbody>
                                </table>
                            </div>

                        </DialogContent>
                    </Dialog>
                </div>
            )
        );
    }

    function viewActivities(visit: VisitItem) {
        const visitID = visit?.id;
        return (
            (
                <div className="text-xs">
                    <b> Activities:</b>

                    <Dialog>
                        <DialogTrigger asChild>
                            <button className="ml-1 text-primary underline cursor-pointer hover:text-primary/80" onClick={() => handleViewActivities(visitID)}>
                                click here
                            </button>
                        </DialogTrigger>

                        <DialogContent className="sm:max-w-xl w-full max-h-[85vh] overflow-y-auto">
                            <DialogHeader>
                                <DialogTitle>Activities</DialogTitle>
                            </DialogHeader>
                            {viewActivityDetails()}
                        </DialogContent>
                    </Dialog>
                </div>
            )
        );
    }
    function viewActivityDetails() {
        if (loadingActivities) {
            return (
                <div className="py-6 text-center text-sm text-muted-foreground">
                    Loading activities...
                </div>
            );
        }

        // 🚫 Empty state
        if (!viewActivity || viewActivity.length === 0) {
            return (
                <div className="py-6 text-center text-sm text-muted-foreground">
                    No activities found
                </div>
            );
        }
        const timelineItems = viewActivity.map((c: any) => ({
            title: <span className="text-foreground">{formatToISTDateShort(c.date) || "-"}</span>,
            content: (
                <div className="text-md md:text-sm leading-relaxed">
                    <div
                        className="text-foreground"
                        dangerouslySetInnerHTML={{ __html: c.visit_comments }}
                    />
                    {c.attachment?.attachment && (

                        (c.attachment?.asset_type && c.attachment?.asset_type == 1) ? (
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button variant="outline" size="sm" className="mt-2 w-fit dark:bg-white"
                                    >
                                        View Attachment
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent
                                    side="right"
                                    align="center"
                                    className="w-64 p-2"
                                >
                                    <a
                                        href={c.attachment.attachment}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="no-underline"
                                    >
                                        <img
                                            src={c.attachment.attachment}
                                            alt="Attachment preview"
                                            className="w-full h-auto rounded-md border object-contain"
                                        />
                                    </a>
                                    {/* </a> */}
                                </PopoverContent>

                            </Popover>
                        ) : <TimeLineButton variant="outlined" size="middle" className="mt-2 w-fit dark:border-muted dark:text-white">
                            <a
                                href={c.attachment.attachment}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="no-underline"
                            >
                                View Attachment
                            </a>
                        </TimeLineButton>

                    )}
                </div>
            ),
        }));

        const sharedProps = {
            items: timelineItems,
        };

        return (
            <div className="h-auto overflow-auto pr-4  custom-scroll">
                <Flex vertical gap="middle">
                    <Typography.Title level={5} style={{ margin: 0 }} />
                    <Timeline
                        {...sharedProps}
                        titleSpan={crmType === "GoDeskless" ? "50%" : "25%"}
                        styles={styles}
                        variant="filled"
                        className="dark:text-white"
                    />
                </Flex>
            </div>
        );
    }
}