"use client";

import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { AlertCircle, MessageSquareReply, FileText, Edit } from "lucide-react";
import { CommAutoResponses, serverConfig } from "../../types/server-config";

interface CommAutoResponsesSectionProps {
    commAutoResponse: CommAutoResponses;
    onCommAutoResponsesChange: (section: keyof serverConfig, parameter: keyof CommAutoResponses, value: boolean) => void;
}

export function CommAutoResponsesSection({
    commAutoResponse,
    onCommAutoResponsesChange,
}: CommAutoResponsesSectionProps) {

    return (
        <div className="py-6 border-b last:border-b-0">
            <div className="flex flex-col md:flex-row md:items-start gap-6">
                {/* Left Column: Section Title and Description */}
                <div className="flex-shrink-0 md:w-1/3">
                    <h3 className="text-base font-semibold mb-2">
                        Customer Preferred Communication Channel
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        Communicate with customers via their chosen channel.
                    </p>

                    <div className="flex items-start gap-2 p-3 rounded-md bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-200 dark:border-yellow-800 mt-4">
                        <AlertCircle className="h-4 w-4 text-yellow-600 dark:text-yellow-500 mt-0.5 flex-shrink-0" />
                        <p className="text-xs text-yellow-700 dark:text-yellow-400">
                            Communication Channel selection is currently disabled. Enable the <strong>Preferred Communication Channel</strong> feature above to configure customer communication preferences. Until enabled, notifications will be sent to the ticket's origin channel.
                        </p>
                    </div>
                </div>

                {/* Right Column: Communication Options */}
                <div className="flex-1 space-y-4">
                    {/* Mode Selection */}
                    <div className="space-y-3">
                        <div className="flex items-start justify-between gap-4 py-2">
                            <div className="flex items-start gap-3 flex-1 min-w-0">
                                <MessageSquareReply className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                                <div className="flex-1 min-w-0">
                                    <Label
                                        className="text-sm font-medium block"
                                    >
                                        Customer support auto-responses based on the selected communication channel
                                    </Label>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        Automatically send predefined responses to customers based on the selected communication channel.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Auto Responses */}
                        <div className="space-y-3 ml-6 pl-3 border-l-2 border-muted-foreground/20">
                            {/* Default Auto Responses */}
                            <div className={"flex items-start justify-between gap-2 py-2 transition-opacity"}>
                                <div className="flex items-start gap-3 flex-1 min-w-0">
                                    <FileText className={"h-5 w-5 flex-shrink-0 mt-0.5 text-primary"} />
                                    <div className="flex-1 min-w-0">
                                        <Label
                                            htmlFor="default-resp"
                                            className={"text-sm font-medium cursor-pointer block"}
                                        >
                                            Default Auto Responses
                                        </Label>
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            Use system-defined automatic responses for common customer support interactions.
                                        </p>
                                    </div>
                                </div>
                                <Switch
                                    id="default-resp"
                                    checked={commAutoResponse.communication_autoresponses}
                                    onCheckedChange={(checked) => onCommAutoResponsesChange("Com_auto_responses", "communication_autoresponses", checked)}
                                    className={"flex-shrink-0 cursor-pointer"}
                                />
                            </div>

                            {/* Customize Auto Responses */}
                            <div className={"flex items-start justify-between gap-2 py-2 transition-opacity"}>
                                <div className="flex items-start gap-3 flex-1 min-w-0">
                                    <Edit className={"h-5 w-5 flex-shrink-0 mt-0.5 text-primary"} />
                                    <div className="flex-1 min-w-0">
                                        <Label
                                            htmlFor="auto-resp"
                                            className={"text-sm font-medium cursor-pointer block"}
                                        >
                                            Customize Auto Responses
                                        </Label>
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            Create and modify automated replies to match your support workflow and communication style.
                                        </p>
                                    </div>
                                </div>
                                <Switch
                                    id="auto-resp"
                                    checked={!commAutoResponse.communication_autoresponses}
                                    onCheckedChange={(checked) => onCommAutoResponsesChange("Com_auto_responses", "communication_autoresponses", !checked)}
                                    className={"flex-shrink-0 cursor-pointer"}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}