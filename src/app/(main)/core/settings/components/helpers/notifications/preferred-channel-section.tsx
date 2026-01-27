"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { AlertCircle, MessageCircle, Mail, Smartphone } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CommunicationChannels } from "../../../types/notifications";

interface PreferredChannelSectionProps {
    enabled: boolean;
    channels: CommunicationChannels;
    onEnabledChange: (enabled: boolean) => void;
    onChannelChange: (channel: keyof CommunicationChannels, value: boolean) => void;
}

export function PreferredChannelSection({
    enabled,
    channels,
    onEnabledChange,
    onChannelChange,
}: PreferredChannelSectionProps) {
    return (
        <Card>
            <CardHeader className="pb-4">
                <CardTitle className="text-base font-semibold">
                    Customer Preferred Communication Channel
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Master Toggle */}
                <div className="flex items-center justify-between gap-4 pb-2">
                    <div className="flex-1 min-w-0">
                        <Label
                            htmlFor="preferred-communication"
                            className="text-sm font-medium"
                        >
                            Preferred Communication Channel
                        </Label>
                        <p className="text-xs text-muted-foreground mt-1">
                            Communicate with customers via their chosen channel.
                        </p>
                    </div>
                    <Switch
                        id="preferred-communication"
                        checked={enabled}
                        onCheckedChange={onEnabledChange}
                    />
                </div>

                <Separator />

                {/* Channel Options */}
                <div className="space-y-1">
                    {/* Disabled Message */}
                    {!enabled && (
                        <div className="flex items-start gap-2 p-3 rounded-md bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 mb-4">
                            <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-500 mt-0.5 flex-shrink-0" />
                            <p className="text-xs text-amber-700 dark:text-amber-400">
                                Enable Preferred Communication Channel to select your preferred communication mediums.
                            </p>
                        </div>
                    )}

                    {/* WhatsApp */}
                    <div
                        className={cn(
                            "flex items-center justify-between gap-4 py-3 pl-4 border-l-2",
                            enabled ? "border-l-primary/30" : "border-l-muted opacity-50 cursor-not-allowed"
                        )}
                    >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                            <MessageCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                            <div>
                                <Label
                                    htmlFor="channel-whatsapp"
                                    className={cn(
                                        "text-sm font-medium",
                                        !enabled && "cursor-not-allowed"
                                    )}
                                >
                                    WhatsApp
                                </Label>
                                <p className="text-xs text-muted-foreground">
                                    Send notifications via WhatsApp messaging.
                                </p>
                            </div>
                        </div>
                        <Switch
                            id="channel-whatsapp"
                            checked={channels.whatsapp}
                            onCheckedChange={(checked) => onChannelChange("whatsapp", checked)}
                            disabled={!enabled}
                            className={cn(!enabled && "cursor-not-allowed")}
                        />
                    </div>

                    {/* SMS */}
                    <div
                        className={cn(
                            "flex items-center justify-between gap-4 py-3 pl-4 border-l-2",
                            enabled ? "border-l-primary/30" : "border-l-muted opacity-50 cursor-not-allowed"
                        )}
                    >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                            <Smartphone className="h-4 w-4 text-blue-600 flex-shrink-0" />
                            <div>
                                <Label
                                    htmlFor="channel-sms"
                                    className={cn(
                                        "text-sm font-medium",
                                        !enabled && "cursor-not-allowed"
                                    )}
                                >
                                    SMS
                                </Label>
                                <p className="text-xs text-muted-foreground">
                                    Send notifications via SMS text messages.
                                </p>
                            </div>
                        </div>
                        <Switch
                            id="channel-sms"
                            checked={channels.sms}
                            onCheckedChange={(checked) => onChannelChange("sms", checked)}
                            disabled={!enabled}
                            className={cn(!enabled && "cursor-not-allowed")}
                        />
                    </div>

                    {/* Email */}
                    <div
                        className={cn(
                            "flex items-center justify-between gap-4 py-3 pl-4 border-l-2",
                            enabled ? "border-l-primary/30" : "border-l-muted opacity-50 cursor-not-allowed"
                        )}
                    >
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                            <Mail className="h-4 w-4 text-purple-600 flex-shrink-0" />
                            <div>
                                <Label
                                    htmlFor="channel-email"
                                    className={cn(
                                        "text-sm font-medium",
                                        !enabled && "cursor-not-allowed"
                                    )}
                                >
                                    Email
                                </Label>
                                <p className="text-xs text-muted-foreground">
                                    Send notifications via email messages.
                                </p>
                            </div>
                        </div>
                        <Switch
                            id="channel-email"
                            checked={channels.email}
                            onCheckedChange={(checked) => onChannelChange("email", checked)}
                            disabled={!enabled}
                            className={cn(!enabled && "cursor-not-allowed")}
                        />
                    </div>
                </div>

                {/* Notes Section */}
                <div className="mt-4 pt-4 border-t">
                    {enabled ? (
                        <div className="space-y-2 text-xs text-muted-foreground">
                            <p className="font-medium text-foreground">Note:</p>
                            <ol className="list-decimal list-inside space-y-1 pl-1">
                                <li>
                                    If the Preferred Communication is not selected, the notifications will be sent to the origin of the ticket.
                                </li>
                                <li>
                                    The chosen communication channel changes for the tickets can be seen on the new ticket created after the changes are saved.
                                </li>
                                <li>
                                    The dispatcher can change the communication channel as per the choice on the ticket as well.
                                </li>
                            </ol>
                        </div>
                    ) : (
                        <p className="text-xs text-muted-foreground italic">
                            If the Preferred Communication is not selected, the notifications will be sent to the origin of the ticket.
                        </p>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
