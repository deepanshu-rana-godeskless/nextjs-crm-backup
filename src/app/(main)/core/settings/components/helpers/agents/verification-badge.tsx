"use client";

import * as React from "react";
import { CheckCircle, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface VerificationBadgeProps {
    isVerified: boolean;
    className?: string;
}

/**
 * Reusable badge component for showing verification status
 * Shows green CheckCircle for verified, red XCircle for not verified
 */
export function VerificationBadge({ isVerified, className }: VerificationBadgeProps) {
    if (isVerified) {
        return (
            <Badge
                variant="default"
                className={cn(
                    "bg-green-100 text-green-800 border-green-100 font-semibold text-xs max-w-[110px] whitespace-normal break-words leading-tight",
                    className
                )}
            >
                <CheckCircle className="mr-1 h-3 w-3" />
                Verified
            </Badge>
        );
    }

    return (
        <Badge
            variant="secondary"
            className={cn(
                "bg-red-100 text-red-800 border-red-100 font-semibold text-xs max-w-[110px] whitespace-normal break-words leading-tight",
                className
            )}
        >
            <XCircle className="mr-1 h-3 w-3" />
            Not Verified
        </Badge>
    );
}
