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
import { AlertTriangle, Trash2, X, ExternalLink, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { deleteAgent } from "../../../services/index";
import type { AgentRow, AgentOpenVisitItem, DeleteAgentPayload } from "../../../types/agents";
import { useState } from "react";

interface ConfirmDeleteDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    data: any[] | null;
    title?: string;
    shortTitle?: string;
    type?: string;
}

export function ConfirmDeleteDialog({
    open,
    onOpenChange,
    data,
    title,
    shortTitle,
    type,
}: ConfirmDeleteDialogProps) {
    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            {/* <AlertDialogContent className="max-w-md max-h-[85vh] flex flex-col"> */}
            <AlertDialogContent className="w-[90vw] max-w-4xl max-h-[85vh] flex flex-col">

                <AlertDialogHeader className="flex-shrink-0">
                    <AlertDialogTitle className="flex items-center gap-2">
                        <>
                            <AlertTriangle className="h-5 w-5 text-amber-500" />
                            Cannot Delete {title}?
                        </>

                    </AlertDialogTitle>
                    <AlertDialogDescription asChild>
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <p className="text-sm text-amber-600 dark:text-amber-400">
                                    Sorry! You cannot delete this {title} as this {shortTitle} is already mapped with {type}(s).
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    Following are the {type}s associated with the above {title}:
                                </p>

                                {/* <div className="h-[250px] w-full overflow-hidden rounded-md border"> */}
                                <div className="flex-1 h-[250px] w-full overflow-hidden rounded-md border">

                                    <ScrollArea className="h-full w-full">
                                        <div className="p-2 space-y-2 w-full">
                                            {data?.map((d) => (
                                                <div
                                                    key={d.id}
                                                    className="flex items-center gap-2 p-2 bg-muted/30 rounded-md w-full overflow-hidden"
                                                >
                                                    <Badge variant="outline" className="shrink-0">
                                                        #{d.id}
                                                    </Badge>
                                                    <span className="text-sm truncate flex-1 min-w-0" title={d.name}>
                                                        {d.name}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </ScrollArea>
                                </div>
                            </div>

                        </div>
                    </AlertDialogDescription>
                </AlertDialogHeader>

                <AlertDialogFooter className="sm:justify-between flex-shrink-0">
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        className="cursor-pointer"
                    >
                        <X className="mr-1.5 h-4 w-4" />
                        Close
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
