"use client";

import * as React from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { AlertCircle, MessageCircle, Mail, Smartphone, MessageSquareText } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CommunicationChannels } from "../../../types/notifications";

interface PreferredChannelSectionProps {
    enabled: boolean;
    channels: CommunicationChannels;
    onEnabledChange: (enabled: boolean) => void;
    onChannelChange: (channel: keyof CommunicationChannels, value: boolean) => void;
    showPreferredWarning?: boolean;
}

export function PreferredChannelSection({
    enabled,
    channels,
    onEnabledChange,
    onChannelChange,
    showPreferredWarning,
}: PreferredChannelSectionProps) {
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

                    {/* Disabled Message */}
                    {!enabled && (
                        <div className="flex items-start gap-2 p-3 rounded-md bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-200 dark:border-yellow-800 mt-4">
                            <AlertCircle className="h-4 w-4 text-yellow-600 dark:text-yellow-500 mt-0.5 flex-shrink-0" />
                            <p className="text-xs text-yellow-700 dark:text-yellow-400">
                                Communication Channel selection is currently disabled. Enable the <strong>Preferred Communication Channel</strong> feature above to configure customer communication preferences. Until enabled, notifications will be sent to the ticket's origin channel.
                            </p>
                        </div>
                    )}

                    {/* Notes Section - Only show when enabled */}
                    {enabled && (
                        <div className="mt-6 p-3 rounded-md bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-200 dark:border-yellow-800">
                            <div className="text-xs text-yellow-700 dark:text-yellow-400 space-y-1">
                                <p className="font-medium mb-2">Note:</p>
                                {showPreferredWarning && (
                                    <div className="mb-2 flex items-start gap-2">
                                        <AlertCircle className="h-4 w-4 text-yellow-600 dark:text-yellow-500 mt-0.5 flex-shrink-0" />
                                        <span>
                                            Please select at least one channel (WhatsApp, SMS, or Email) when Preferred Communication Channel is enabled.
                                        </span>
                                    </div>
                                )}
                                <ol className="list-decimal list-inside space-y-1 pl-1">
                                    <li>
                                        If the Preferred Communication Channel is not selected, notifications will be sent based on the ticket's origin.
                                    </li>
                                    <li>
                                        Communication channel changes take effect for new tickets created after changes are saved.
                                    </li>
                                    <li>
                                        Dispatchers can override the communication channel preference directly on the ticket.
                                    </li>
                                </ol>
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Column: Channel Options */}
                <div className="flex-1 space-y-4">
                    {/* Mode Selection */}
                    <div className="space-y-3">
                        {/* Preferred Communication Channel - Master Switch */}
                        <div className="flex items-start justify-between gap-4 py-2">
                            <div className="flex items-start gap-3 flex-1 min-w-0">
                                <MessageSquareText className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                                <div className="flex-1 min-w-0">
                                    <Label
                                        htmlFor="preferred-communication"
                                        className="text-sm font-medium cursor-pointer block"
                                    >
                                        Preferred Communication Channel
                                    </Label>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        Enable to allow customers to receive notifications via their preferred channel.
                                    </p>
                                </div>
                            </div>
                            <Switch
                                id="preferred-communication"
                                checked={enabled}
                                onCheckedChange={onEnabledChange}
                                className="flex-shrink-0 cursor-pointer"
                            />
                        </div>

                        {/* Child Channels - Indented */}
                        <div className="space-y-3 ml-6 pl-3 border-l-2 border-muted-foreground/20">
                            {/* WhatsApp */}
                            <div className={cn("flex items-start justify-between gap-2 py-2 transition-opacity", !enabled && "opacity-50")}>
                                <div className="flex items-start gap-3 flex-1 min-w-0">
                                    <MessageCircle className={cn("h-5 w-5 flex-shrink-0 mt-0.5", enabled ? "text-primary" : "text-muted-foreground")} />
                                    <div className="flex-1 min-w-0">
                                        <Label
                                            htmlFor="channel-whatsapp"
                                            className={cn(
                                                "text-sm font-medium cursor-pointer block",
                                                !enabled && "cursor-not-allowed"
                                            )}
                                        >
                                            WhatsApp
                                        </Label>
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            Send notifications via WhatsApp messaging.
                                        </p>
                                    </div>
                                </div>
                                <Switch
                                    id="channel-whatsapp"
                                    checked={channels.whatsapp}
                                    onCheckedChange={(checked) => onChannelChange("whatsapp", checked)}
                                    disabled={!enabled}
                                    className={cn("flex-shrink-0 cursor-pointer", !enabled && "cursor-not-allowed")}
                                />
                            </div>

                            {/* SMS */}
                            <div className={cn("flex items-start justify-between gap-2 py-2 transition-opacity", !enabled && "opacity-50")}>
                                <div className="flex items-start gap-3 flex-1 min-w-0">
                                    <Smartphone className={cn("h-5 w-5 flex-shrink-0 mt-0.5", enabled ? "text-primary" : "text-muted-foreground")} />
                                    <div className="flex-1 min-w-0">
                                        <Label
                                            htmlFor="channel-sms"
                                            className={cn(
                                                "text-sm font-medium cursor-pointer block",
                                                !enabled && "cursor-not-allowed"
                                            )}
                                        >
                                            SMS
                                        </Label>
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            Send notifications via SMS text messages.
                                        </p>
                                    </div>
                                </div>
                                <Switch
                                    id="channel-sms"
                                    checked={channels.sms}
                                    onCheckedChange={(checked) => onChannelChange("sms", checked)}
                                    disabled={!enabled}
                                    className={cn("flex-shrink-0 cursor-pointer", !enabled && "cursor-not-allowed")}
                                />
                            </div>

                            {/* Email */}
                            <div className={cn("flex items-start justify-between gap-2 py-2 transition-opacity", !enabled && "opacity-50")}>
                                <div className="flex items-start gap-3 flex-1 min-w-0">
                                    <Mail className={cn("h-5 w-5 flex-shrink-0 mt-0.5", enabled ? "text-primary" : "text-muted-foreground")} />
                                    <div className="flex-1 min-w-0">
                                        <Label
                                            htmlFor="channel-email"
                                            className={cn(
                                                "text-sm font-medium cursor-pointer block",
                                                !enabled && "cursor-not-allowed"
                                            )}
                                        >
                                            Email
                                        </Label>
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            Send notifications via email messages.
                                        </p>
                                    </div>
                                </div>
                                <Switch
                                    id="channel-email"
                                    checked={channels.email}
                                    onCheckedChange={(checked) => onChannelChange("email", checked)}
                                    disabled={!enabled}
                                    className={cn("flex-shrink-0 cursor-pointer", !enabled && "cursor-not-allowed")}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
