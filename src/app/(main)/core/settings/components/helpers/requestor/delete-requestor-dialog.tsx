"use client";

import * as React from "react";
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AlertTriangle, Trash2, X, ExternalLink } from "lucide-react";
import type { RequestorItem, OpenVisitItem } from "../../../types/requestor";
import { getRequestorDisplayName } from "../../../lib/requestor-utils";

interface DeleteRequestorDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    requestor: RequestorItem | null;
    onConfirmDelete: () => Promise<void>;
    isDeleting: boolean;
    openVisits?: OpenVisitItem[];
}

export function DeleteRequestorDialog({
    open,
    onOpenChange,
    requestor,
    onConfirmDelete,
    isDeleting,
    openVisits = [],
}: DeleteRequestorDialogProps) {
    const displayName = requestor ? getRequestorDisplayName(requestor.user) : "";
    const email = requestor?.user?.email || "";
    const hasOpenVisits = openVisits.length > 0;

    const handleConfirm = async () => {
        await onConfirmDelete();
    };

    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent className="max-w-md max-h-[85vh] flex flex-col">
                <AlertDialogHeader className="flex-shrink-0">
                    <AlertDialogTitle className="flex items-center gap-2">
                        {hasOpenVisits ? (
                            <>
                                <AlertTriangle className="h-5 w-5 text-amber-500" />
                                Cannot Delete Requestor
                            </>
                        ) : (
                            <>
                                <Trash2 className="h-5 w-5 text-destructive" />
                                Delete Requestor
                            </>
                        )}
                    </AlertDialogTitle>
                    <AlertDialogDescription asChild>
                        <div className="space-y-4">
                            {hasOpenVisits ? (
                            /* Open Visits Warning */
                            <div className="space-y-2">
                                <p className="text-sm text-amber-600 dark:text-amber-400">
                                This requestor has {openVisits.length} open visit
                                {openVisits.length > 1 ? "s" : ""} that must be resolved before deletion:
                                </p>

                                <div className="h-[250px] w-full overflow-hidden rounded-md border">
                                    <ScrollArea className="h-full w-full">
                                        <div className="p-2 space-y-2 w-full">
                                            {openVisits.map((visit) => (
                                            <div
                                                key={visit.id}
                                                className="flex items-center gap-2 p-2 bg-muted/30 rounded-md w-full overflow-hidden"
                                            >
                                                <Badge variant="outline" className="shrink-0">
                                                    #{visit.id}
                                                </Badge>
                                                <span className="text-sm truncate flex-1 min-w-0" title={visit.subject}>
                                                    {visit.subject}
                                                </span>
                                                <ExternalLink className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                                            </div>
                                            ))}
                                        </div>
                                    </ScrollArea>
                                </div>
                            </div>
                            ) : (
                            <>
                                {/* Confirmation Message */}
                                <p className="text-sm text-foreground">
                                Are you sure you want to delete this requestor? This action cannot be undone.
                                </p>

                                {/* Requestor Info */}
                                <div className="bg-muted/50 rounded-md p-3 space-y-1">
                                <p className="font-medium text-foreground">
                                    {displayName}
                                </p>
                                {email && (
                                    <p className="text-sm text-muted-foreground">
                                    {email}
                                    </p>
                                )}
                                </div>
                            </>
                            )}
                        </div>
                    </AlertDialogDescription>

                </AlertDialogHeader>

                <AlertDialogFooter className="sm:justify-between flex-shrink-0">
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={isDeleting}
                        className="cursor-pointer"
                    >
                        <X className="mr-1.5 h-4 w-4" />
                        {hasOpenVisits ? "Close" : "Cancel"}
                    </Button>

                    {!hasOpenVisits && (
                        <Button
                            variant="destructive"
                            onClick={handleConfirm}
                            disabled={isDeleting}
                            className="cursor-pointer"
                        >
                            {isDeleting ? (
                                <>
                                    <span className="animate-spin mr-1.5">⏳</span>
                                    Deleting...
                                </>
                            ) : (
                                <>
                                    <Trash2 className="mr-1.5 h-4 w-4" />
                                    Confirm Delete
                                </>
                            )}
                        </Button>
                    )}
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
