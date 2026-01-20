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
import { Hash, User, Mail, Calendar, Phone, MapPin, Building2 , CheckCircle, XCircle , Info , Zap , ZapOff , BadgeCheck, UserCog, Globe} from "lucide-react";
import type { RequestorItem } from "../../../types/requestor";
import { Badge } from "@/components/ui/badge";

interface RequestorDetailsSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    requestor: RequestorItem | null;
}

export function RequestorDetailsSheet({
    open,
    onOpenChange,
    requestor,
}: RequestorDetailsSheetProps) {
    if (!requestor) return null;

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="w-full sm:max-w-md h-full overflow-y-auto p-0">
                <SheetHeader className="px-2 pt-6 pb-4 text-xl">
                    <SheetTitle className="flex items-center gap-2">
                        <User className="h-6 w-6 text-primary" />
                        Requestor Details
                    </SheetTitle>
                    <SheetDescription>
                        View complete information about this requestor
                    </SheetDescription>
                    <Separator className="mt-2" />
                </SheetHeader>

                <div className="px-2 pb-6 space-y-6">
                    {/* =====================================================================
                        USER INFORMATION SECTION
                        ===================================================================== */}
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-md text-foreground">User Information</h3>
                        </div>

                        {/* User ID */}
                        <div className="flex justify-between items-center gap-4 py-2.5 px-1 rounded-md">
                            <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                                <Hash className="h-3.5 w-3.5" />
                                User ID
                            </span>
                            <span className="text-sm font-medium text-foreground">
                                {requestor.user?.id}
                            </span>
                        </div>

                        {/* Full Name */}
                        <div className="flex justify-between items-center gap-4 py-2.5 px-1 rounded-md">
                            <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                                <User className="h-3.5 w-3.5" />
                                Full Name
                            </span>
                            <span className="text-sm font-medium text-foreground text-right">
                                {requestor.user?.full_name || "—"}
                            </span>
                        </div>

                        {/* Email */}
                        <div className="flex justify-between items-center gap-4 py-2.5 px-1 rounded-md">
                            <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                                <Mail className="h-3.5 w-3.5" />
                                Email
                            </span>
                            <span className="text-sm font-medium text-foreground text-right break-all">
                                {requestor.user?.email || "—"}
                            </span>
                        </div>

                        {/* Is Verified */}
                        <div className="flex justify-between items-center gap-4 py-2.5 px-1 rounded-md">
                            <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                                <BadgeCheck className="h-3.5 w-3.5" />
                                Verified
                            </span>
                            <span className="text-sm font-medium text-foreground text-right break-all">
                                {requestor.user?.is_email_verified ? <Badge variant="default" className="bg-green-100 text-green-800 border-green-100 font-semibold">
                            <CheckCircle className="mr-1 h-3 w-3" />
                            Verified
                        </Badge> : <Badge variant="secondary" className="bg-red-100 text-red-800 border-red-100 font-semibold">
                            <XCircle className="mr-1 h-3 w-3" />
                            Not Verified
                        </Badge>}
                            </span>
                        </div>

                        {/* Country Code & Phone Number */}
                        <div className="flex justify-between items-center gap-4 py-2.5 px-1 rounded-md">
                            <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                                <Phone className="h-3.5 w-3.5" />
                                Phone
                            </span>
                            <span className="text-sm font-medium text-foreground text-right">
                                {requestor.user?.country_code || "—"} {requestor.user?.phone_number || "—"}
                            </span>
                        </div>

                        {/* Date Joined */}
                        <div className="flex justify-between items-start gap-4 py-2.5 px-1 rounded-md">
                            <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                                <Calendar className="h-3.5 w-3.5" />
                                Date Joined
                            </span>
                            <span className="text-sm font-medium text-foreground text-right">
                                {requestor.user?.date_joined
                                    ? new Date(requestor.user.date_joined).toLocaleDateString(
                                        "en-US",
                                        {
                                            year: "numeric",
                                            month: "short",
                                            day: "numeric",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                        }
                                    )
                                    : "—"}
                            </span>
                        </div>

                        {/* Status */}
                        <div className="flex justify-between items-center gap-4 py-2.5 px-1 rounded-md">
                            <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                                <Info className="h-3.5 w-3.5" />
                                Status
                            </span>
                            <span className="text-sm font-medium text-foreground text-right break-all">
                                {requestor.user?.is_active ? <Badge variant="default" className="bg-green-100 text-green-800 border-green-100 font-semibold">
                            <Zap className="mr-1 h-3 w-3" />
                            Active
                        </Badge> : <Badge variant="secondary" className="bg-red-100 text-red-800 border-red-100 font-semibold">
                            <ZapOff className="mr-1 h-3 w-3" />
                            Inactive
                        </Badge>}
                            </span>
                        </div>
                        
                        {/* Role */}
                        <div className="flex justify-between items-center gap-4 py-2.5 px-1 rounded-md">
                            <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                                <UserCog className="h-3.5 w-3.5" />
                                Role
                            </span>
                            <span className="text-sm font-medium text-foreground text-right">
                                {requestor.user?.role || "—"}
                            </span>
                        </div>
                        
                         {/* TimeZone*/}
                        <div className="flex justify-between items-center gap-4 py-2.5 px-1 rounded-md">
                            <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                                <Globe className="h-3.5 w-3.5" />
                                Timezone
                            </span>
                            <span className="text-sm font-medium text-foreground text-right">
                                {requestor.user?.fw_time_zone || "—"}
                            </span>
                        </div>
                    </div>

                    {/* Separator */}
                    <Separator />

                    {/* =====================================================================
                        LOCATION INFORMATION SECTION
                        ===================================================================== */}
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-md text-foreground">Location Information</h3>
                        </div>

                        {/* Location Name */}
                        <div className="flex justify-between items-center gap-4 py-2.5 px-1 rounded-md">
                            <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                                <Building2 className="h-3.5 w-3.5" />
                                Location Name
                            </span>
                            <span className="text-sm font-medium text-foreground text-right">
                                {requestor.location?.name || "—"}
                            </span>
                        </div>

                        {/* City */}
                        <div className="flex justify-between items-center gap-4 py-2.5 px-1 rounded-md">
                            <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                                <MapPin className="h-3.5 w-3.5" />
                                City
                            </span>
                            <span className="text-sm font-medium text-foreground text-right">
                                {requestor.location?.city || "—"}
                            </span>
                        </div>

                        {/* Country */}
                        <div className="flex justify-between items-center gap-4 py-2.5 px-1 rounded-md">
                            <span className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                                <MapPin className="h-3.5 w-3.5" />
                                Country
                            </span>
                            <span className="text-sm font-medium text-foreground text-right">
                                {requestor.location?.country || "—"}
                            </span>
                        </div>

                        {/* Zipcode */}
                        <div className="flex justify-between items-center gap-4 py-2.5 px-1 rounded-md">
                            <span className="text-sm font-medium text-muted-foreground">
                                Zipcode
                            </span>
                            <span className="text-sm font-medium text-foreground text-right">
                                {requestor.location?.zipcode || "—"}
                            </span>
                        </div>
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}
