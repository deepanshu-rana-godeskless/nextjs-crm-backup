"use client";

import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { AlertCircle, MapPin, Home, LocateFixed } from "lucide-react";
import { IframeFieldAgentLocation, serverConfig } from "../../types/server-config";

interface IframeFieldAgentLocationProps {
    iframeScheduleVisit: IframeFieldAgentLocation;
    onIframeFieldAgentLocationChange: (section: keyof serverConfig, parameter: keyof IframeFieldAgentLocation, value: boolean) => void;
}

export function IframeFieldAgentLocationSection({
    iframeScheduleVisit,
    onIframeFieldAgentLocationChange,
}: IframeFieldAgentLocationProps) {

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

                {/* Right Column: Location Options */}
                <div className="flex-1 space-y-4">
                    {/* Mode Selection */}
                    <div className="space-y-3">
                        <div className="flex items-start justify-between gap-4 py-2">
                            <div className="flex items-start gap-3 flex-1 min-w-0">
                                <MapPin className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                                <div className="flex-1 min-w-0">
                                    <Label
                                        className="text-sm font-medium block"
                                    >
                                        IFrame Schedule Visit Screen - Field Agent location based on
                                    </Label>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        Schedule and assign visits based on the field agent’s location.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Location types */}
                        <div className="space-y-3 ml-6 pl-3 border-l-2 border-muted-foreground/20">
                            {/* Base Location */}
                            <div className={"flex items-start justify-between gap-2 py-2 transition-opacity"}>
                                <div className="flex items-start gap-3 flex-1 min-w-0">
                                    <Home className={"h-5 w-5 flex-shrink-0 mt-0.5 text-primary"} />
                                    <div className="flex-1 min-w-0">
                                        <Label
                                            htmlFor="base-location"
                                            className={"text-sm font-medium cursor-pointer block"}
                                        >
                                            Home Location
                                        </Label>
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            Displays Field Agents based on their home location.
                                        </p>
                                    </div>
                                </div>
                                <Switch
                                    id="base-location"
                                    checked={iframeScheduleVisit.fr_base_location}
                                    onCheckedChange={(checked) => onIframeFieldAgentLocationChange("iframe_schedule_visit_screen", "fr_base_location", checked)}
                                    className={"flex-shrink-0 cursor-pointer"}
                                />
                            </div>

                            {/* Base and Current Location */}
                            <div className={"flex items-start justify-between gap-2 py-2 transition-opacity"}>
                                <div className="flex items-start gap-3 flex-1 min-w-0">
                                    <LocateFixed className={"h-5 w-5 flex-shrink-0 mt-0.5 text-primary"} />
                                    <div className="flex-1 min-w-0">
                                        <Label
                                            htmlFor="current-location"
                                            className={"text-sm font-medium cursor-pointer block"}
                                        >
                                            Current Location
                                        </Label>
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            Displays Field Agents based on their current location.
                                        </p>
                                    </div>
                                </div>
                                <Switch
                                    id="current-location"
                                    checked={!iframeScheduleVisit.fr_base_location}
                                    onCheckedChange={(checked) => onIframeFieldAgentLocationChange("iframe_schedule_visit_screen", "fr_base_location", !checked)}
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