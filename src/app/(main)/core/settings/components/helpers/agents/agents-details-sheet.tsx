"use client";

import * as React from "react";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
    User,
    Mail,
    Phone,
    Calendar,
    MapPin,
    Building2,
    UserCog,
    Globe,
    BadgeCheck,
    Info,
    Wrench,
    Layers,
    Users,
    AlertCircle,
} from "lucide-react";
import { toast } from "sonner";
import { VerificationBadge } from "./verification-badge";
import { ActivateAgentDialog } from "./activate-agent-dialog";
import type { GetAgentDetailsResponse, AgentDetailData } from "../../../types/agents";
import { getAgentDetails } from "../../../services";

interface AgentsDetailsSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    agentId: number | null;
    onDeactivateClick?: () => void;
    onActivateClick?: () => void;
    onActivateSuccess?: () => void | Promise<void>;
}

export function AgentsDetailsSheet({
    open,
    onOpenChange,
    agentId,
    onDeactivateClick,
    onActivateClick,
    onActivateSuccess,
}: AgentsDetailsSheetProps) {
    const [loading, setLoading] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);
    const [activateDialogOpen, setActivateDialogOpen] = React.useState(false);
    const [agentData, setAgentData] = React.useState<GetAgentDetailsResponse | null>(null);

    // Fetch agent details when sheet opens with valid agentId
    React.useEffect(() => {
        if (!open || !agentId) {
            setAgentData(null);
            setError(null);
            return;
        }

        const fetchDetails = async () => {
            setLoading(true);
            setError(null);
            try {
                const token = localStorage.getItem("token");
                if (!token) {
                    setError("Authentication token not found");
                    setLoading(false);
                    return;
                }

                const response = await getAgentDetails(token, agentId);
                setAgentData(response);
                setError(null);
            } catch (err) {
                const errorMsg =
                    err instanceof Error ? err.message : "Failed to load agent details";
                setError(errorMsg);
                toast.error(errorMsg);
            } finally {
                setLoading(false);
            }
        };

        fetchDetails();
    }, [open, agentId]);

    const userDetails = agentData?.agent_data;
    const groupData = agentData?.group_data || [];
    const locationData = agentData?.location;
    const skillsData = agentData?.skills || [];

    // Determine if deactivate button should be shown
    const shouldShowDeactivateButton = React.useMemo(() => {
        if (!userDetails) return false;
        const isGoDesklessSource =
            userDetails.user_source === "GoDeskless" || locationData?.source === "GoDeskless";
        const isNotDeactivated = !userDetails.is_deactivated;
        return isGoDesklessSource && isNotDeactivated;
    }, [userDetails, locationData]);

    // Determine if activate button should be shown
    const shouldShowActivateButton = React.useMemo(() => {
        if (!userDetails) return false;
        const isGoDesklessSource =
            userDetails.user_source === "GoDeskless" || locationData?.source === "GoDeskless";
        const isDeactivated = userDetails.is_deactivated;
        return isGoDesklessSource && isDeactivated;
    }, [userDetails, locationData]);

    // Format date using browser's local timezone
    const getFormattedDateWithTimezone = (dateString: string) => {
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
            });
        } catch {
            return dateString;
        }
    };

    if (!agentId) return null;

    // Format complete address
    const formatAddress = () => {
        if (!locationData) return "-";
        const parts = [];
        if (locationData.name) parts.push(locationData.name);
        if (locationData.line1) parts.push(locationData.line1);
        if (locationData.line2) parts.push(locationData.line2);
        if (locationData.city) parts.push(locationData.city);
        if (locationData.zipcode) parts.push(locationData.zipcode);
        if (locationData.state) parts.push(locationData.state);
        if (locationData.country) parts.push(locationData.country);
        return parts.length > 0 ? parts.join(", ") : "-";
    };

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="w-full sm:max-w-md h-full overflow-y-auto p-0">
                <SheetHeader className="px-2 pt-2 pb-2 text-xl">
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-1">
                            <User className="h-6 w-6 text-primary" />
                            <SheetTitle className="flex-1">Agent Details</SheetTitle>
                        </div>
                    </div>
                    <SheetDescription>
                        View complete information about this agent
                    </SheetDescription>
                    <Separator className="mt-2" />
                </SheetHeader>

                <div className="px-2 pb-6 space-y-6">
                    {loading && (
                        <div className="space-y-4">
                            {[...Array(10)].map((_, i) => (
                                <Skeleton key={i} className="h-8 w-full" />
                            ))}
                        </div>
                    )}

                    {error && (
                        <div className="rounded-lg bg-red-50 dark:bg-red-900/20 p-4 border border-red-200 dark:border-red-800">
                            <div className="flex gap-3">
                                <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                                <div className="space-y-2">
                                    <p className="text-sm font-medium text-red-900 dark:text-red-200">
                                        Failed to load agent details
                                    </p>
                                    <p className="text-xs text-red-800 dark:text-red-300">
                                        {error}
                                    </p>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => {
                                            if (agentId) {
                                                setLoading(true);
                                                setError(null);
                                                const token = localStorage.getItem("token");
                                                if (token) {
                                                    getAgentDetails(token, agentId)
                                                        .then((res) => {
                                                            setAgentData(res);
                                                            setError(null);
                                                        })
                                                        .catch((err) => {
                                                            setError(
                                                                err instanceof Error
                                                                    ? err.message
                                                                    : "Failed to load details"
                                                            );
                                                        })
                                                        .finally(() => setLoading(false));
                                                }
                                            }
                                        }}
                                        className="text-xs h-7"
                                    >
                                        Retry
                                    </Button>
                                </div>
                            </div>
                        </div>
                    )}

                    {!loading && !error && userDetails && (
                        <>
                            {/* =================================================================== */}
                            {/* USER INFORMATION SECTION */}
                            {/* =================================================================== */}
                            <div className="space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                    <h3 className="font-semibold text-md text-foreground">
                                        User Information
                                    </h3>
                                    <div className="flex gap-2 shrink-0">
                                        {shouldShowDeactivateButton && (
                                            <Button
                                                variant="destructive"
                                                size="sm"
                                                onClick={() => {
                                                    onDeactivateClick?.();
                                                }}
                                                className="cursor-pointer dark:bg-red-700 dark:hover:bg-red-600 dark:focus:ring-red-500 hover:bg-red-700 focus:ring-red-500"
                                            >
                                                Deactivate
                                            </Button>
                                        )}
                                        {shouldShowActivateButton && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => {
                                                    setActivateDialogOpen(true);
                                                    onActivateClick?.();
                                                }}
                                                className="shrink-0 cursor-pointer dark:bg-green-700 dark:hover:bg-green-600 dark:focus:ring-green-500 hover:bg-green-100 focus:ring-green-500 bg-green-50 border-green-200 text-primary hover:text-green-800"
                                            >
                                                Activate
                                            </Button>
                                        )}
                                    </div>
                                </div>

                                {/* Full Name */}
                                <div className="flex justify-between items-center gap-4 py-2.5 px-1 rounded-md">
                                    <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                                        <User className="h-3.5 w-3.5" />
                                        Name
                                    </span>
                                    <span className="text-sm font-medium text-foreground text-right">
                                        {userDetails.full_name || "—"}
                                    </span>
                                </div>

                                {/* Role */}
                                <div className="flex justify-between items-center gap-4 py-2.5 px-1 rounded-md">
                                    <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                                        <UserCog className="h-3.5 w-3.5" />
                                        Role
                                    </span>
                                    <span className="text-sm font-medium text-foreground text-right">
                                        {userDetails.role_list?.length
                                            ? userDetails.role_list.join(", ")
                                            : "—"}
                                    </span>
                                </div>

                                {/* Email */}
                                <div className="flex justify-between items-center gap-4 py-2.5 px-1 rounded-md">
                                    <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                                        <Mail className="h-3.5 w-3.5" />
                                        Email
                                    </span>
                                    <span className="text-sm font-medium text-foreground text-right break-all">
                                        {userDetails.email || "—"}
                                    </span>
                                </div>

                                {/* Phone Number */}
                                <div className="flex justify-between items-center gap-4 py-2.5 px-1 rounded-md">
                                    <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                                        <Phone className="h-3.5 w-3.5" />
                                        Phone
                                    </span>
                                    <span className="text-sm font-medium text-foreground text-right">
                                        {userDetails.country_code || "—"}{" "}
                                        {userDetails.phone_number || "—"}
                                    </span>
                                </div>

                                {/* Timezone */}
                                <div className="flex justify-between items-center gap-4 py-2.5 px-1 rounded-md">
                                    <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                                        <Globe className="h-3.5 w-3.5" />
                                        Timezone
                                    </span>
                                    <span className="text-sm font-medium text-foreground text-right">
                                        {userDetails.fw_time_zone || "—"}
                                    </span>
                                </div>

                                {/* Email Verified - Conditional Rendering */}
                                {userDetails && "is_email_verified" in userDetails && (
                                    <div className="flex justify-between items-center gap-4 py-2.5 px-1 rounded-md">
                                        <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                                            <BadgeCheck className="h-3.5 w-3.5" />
                                            Email Verified
                                        </span>
                                        <VerificationBadge
                                            isVerified={
                                                (
                                                    userDetails as AgentDetailData & {
                                                        is_email_verified?: boolean;
                                                    }
                                                ).is_email_verified ?? false
                                            }
                                        />
                                    </div>
                                )}

                                {/* Active Status - Conditional Rendering */}
                                {userDetails && "is_active" in userDetails && (
                                    <div className="flex justify-between items-center gap-4 py-2.5 px-1 rounded-md">
                                        <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                                            <Info className="h-3.5 w-3.5" />
                                            Active Status
                                        </span>
                                        <span className="text-sm font-medium text-foreground text-right">
                                            {(
                                                userDetails as AgentDetailData & {
                                                    is_active?: boolean;
                                                }
                                            ).is_active ? (
                                                <Badge variant="default" className="bg-green-100 text-green-800 border-green-100 font-semibold">
                                                    Yes
                                                </Badge>
                                            ) : (
                                                <Badge variant="secondary" className="bg-red-100 text-red-800 border-red-100 font-semibold">
                                                    No
                                                </Badge>
                                            )}
                                        </span>
                                    </div>
                                )}

                                {/* Created On */}
                                <div className="flex justify-between items-start gap-4 py-2.5 px-1 rounded-md">
                                    <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                                        <Calendar className="h-3.5 w-3.5" />
                                        Created On
                                    </span>
                                    <span className="text-sm font-medium text-foreground text-right">
                                        {userDetails.date_joined
                                            ? getFormattedDateWithTimezone(
                                                userDetails.date_joined
                                            )
                                            : "—"}
                                    </span>
                                </div>
                            </div>

                            {/* Separator */}
                            <Separator />

                            {/* =================================================================== */}
                            {/* LOCATION INFORMATION SECTION */}
                            {/* =================================================================== */}
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <h3 className="font-semibold text-md text-foreground">
                                        Location Information
                                    </h3>
                                </div>

                                {/* Complete Address */}
                                <div className="flex gap-4 py-1.5 px-1 rounded-md items-start">
                                    <span className="text-sm font-medium text-muted-foreground flex items-start gap-1.5 flex-shrink-0 pt-0.5">
                                        <MapPin className="h-3.5 w-3.5 mt-0.5" />
                                        Address
                                    </span>
                                    <span className="text-sm font-medium text-foreground text-right break-words leading-relaxed">
                                        {formatAddress()}
                                    </span>
                                </div>
                            </div>

                            {/* Separator */}
                            <Separator />

                            {/* =================================================================== */}
                            {/* PROFESSIONAL DETAILS SECTION */}
                            {/* =================================================================== */}
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <h3 className="font-semibold text-md text-foreground">
                                        Professional Details
                                    </h3>
                                </div>

                                {/* Manager */}
                                <div className="flex justify-between items-center gap-4 py-2.5 px-1 rounded-md">
                                    <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                                        <Users className="h-3.5 w-3.5" />
                                        Manager
                                    </span>
                                    <span className="text-sm font-medium text-foreground text-right">
                                        {userDetails.manager || "—"}
                                    </span>
                                </div>

                                {/* Source */}
                                <div className="flex justify-between items-center gap-4 py-2.5 px-1 rounded-md">
                                    <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                                        <Building2 className="h-3.5 w-3.5" />
                                        Source
                                    </span>
                                    <span className="text-sm font-medium text-foreground text-right">
                                        {userDetails.user_source || "—"}
                                    </span>
                                </div>

                                {/* Skills */}
                                <div className="flex gap-4 py-1.5 px-1 rounded-md items-start justify-between">
                                    <span className="text-sm font-medium text-muted-foreground flex items-start gap-1.5 flex-shrink-0 pt-0.5">
                                        <Wrench className="h-3.5 w-3.5 mt-0.5" />
                                        Skills
                                    </span>
                                    <div className="text-right ml-auto">
                                        {skillsData && skillsData.length > 0 ? (
                                            <div className="flex flex-wrap gap-2 justify-end">
                                                {skillsData.map((skill, idx) => (
                                                    <Badge
                                                        key={idx}
                                                        variant="outline"
                                                        className="text-xs"
                                                    >
                                                        {skill.name}
                                                        {skill.proficiency &&
                                                            ` - ${skill.proficiency}`}
                                                    </Badge>
                                                ))}
                                            </div>
                                        ) : (
                                            <span className="text-sm font-medium text-muted-foreground">
                                                —
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Groups */}
                                <div className="flex gap-4 py-1.5 px-1 rounded-md items-start justify-between">
                                    <span className="text-sm font-medium text-muted-foreground flex items-start gap-1.5 flex-shrink-0 pt-0.5">
                                        <Layers className="h-3.5 w-3.5 mt-0.5" />
                                        Groups
                                    </span>
                                    <div className="text-right ml-auto">
                                        {groupData && groupData.length > 0 ? (
                                            <div className="flex flex-wrap gap-2 justify-end">
                                                {groupData.map((group, idx) => (
                                                    <Badge
                                                        key={idx}
                                                        variant="outline"
                                                        className="text-xs"
                                                    >
                                                        {group.name}
                                                    </Badge>
                                                ))}
                                            </div>
                                        ) : (
                                            <span className="text-sm font-medium text-muted-foreground">
                                                —
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </SheetContent>

            {/* Activate Agent Dialog */}
            {userDetails && (
                <ActivateAgentDialog
                    open={activateDialogOpen}
                    onOpenChange={setActivateDialogOpen}
                    agentId={userDetails.user_id}
                    agentName={userDetails.full_name || "Agent"}
                    userSource={userDetails.user_source || ""}
                    onActivateSuccess={async () => {
                        // Close the activate dialog
                        setActivateDialogOpen(false);

                        // Silently refresh agent details without showing loading state
                        if (agentId) {
                            const token = localStorage.getItem("token");
                            if (token) {
                                try {
                                    const res = await getAgentDetails(token, agentId);
                                    setAgentData(res);
                                } catch (err) {
                                    console.error("Failed to refresh agent details:", err);
                                }
                            }
                        }

                        // Call parent's callback for silent list refresh and sheet close
                        if (onActivateSuccess) {
                            await onActivateSuccess();
                        }
                    }}
                />
            )}
        </Sheet>
    );
}
