"use client";

import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { AlertCircle, Bot, Home, Navigation } from "lucide-react";
import { cn } from "@/lib/utils";
import { AutoAssignmentParameters, serverConfig } from "../../types/server-config";
import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface AutoAssignmentSectionProps {
    autoAssignmentParameters: AutoAssignmentParameters;
    onAutoAssignmentParameterChange: (section: keyof serverConfig, parameter: keyof AutoAssignmentParameters, value: boolean | number) => void;
    onValidationError: (isError: boolean) => void;
}

export function AutoAssignmentSection({
    autoAssignmentParameters,
    onAutoAssignmentParameterChange,
    onValidationError
}: AutoAssignmentSectionProps) {
    const [radius, setRadius] = useState({
        radius1: 0,
        radius2: 0,
        radius3: 0,
        radius4: 0,
        radius5: 0
    });
    const [error, setError] = useState("");

    useEffect(() => {
        setRadius({
            radius1: autoAssignmentParameters.radius1 || 0,
            radius2: autoAssignmentParameters.radius2 || 0,
            radius3: autoAssignmentParameters.radius3 || 0,
            radius4: autoAssignmentParameters.radius4 || 0,
            radius5: autoAssignmentParameters.radius5 || 0
        });
    }, [autoAssignmentParameters]);

    const handleChange = (key: string, value: string) => {
        // allow only numbers
        if (!/^\d*$/.test(value)) return

        // restrict to 4 digits
        if (value.length > 4) return

        const updated = {
            ...radius,
            [key]: value
        }
        setRadius(updated)
        onAutoAssignmentParameterChange("auto_assignement", key as keyof AutoAssignmentParameters, Number(value));
        validateRadius(updated);
    }

    const validateRadius = (data: any) => {
        const r1 = Number(data.radius1)
        const r2 = Number(data.radius2)
        const r3 = Number(data.radius3)
        const r4 = Number(data.radius4)
        const r5 = Number(data.radius5)

        for (const [key, value] of Object.entries(data)) {
            if (!value) {
                const index = key.replace("radius", "")
                setError(`Radius ${index} is required`)
                onValidationError(true);
                return false
            }
        }

        if (!(r1 < r2 && r2 < r3 && r3 < r4 && r4 < r5)) {
            setError("Radius must follow sequence: R1 < R2 < R3 < R4 < R5")
            onValidationError(true);
            return false
        }

        setError("")
        onValidationError(false);
        return true
    }

    const onSwitchValueChange = (checked: boolean, type: "base" | "both") => {
        const isBase = type === "base";
        if(isBase) {
            setError("");
            onValidationError(false);
        }
        onAutoAssignmentParameterChange("auto_assignement", "based_on_base_location", isBase ? checked : !checked);
        onAutoAssignmentParameterChange("auto_assignement", "based_on_both_location", isBase ? !checked : checked);
    }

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
                        {/* Auto Assignment - Master Switch */}
                        <div className="flex items-start justify-between gap-4 py-2">
                            <div className="flex items-start gap-3 flex-1 min-w-0">
                                <Bot className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                                <div className="flex-1 min-w-0">
                                    <Label
                                        htmlFor="auto-assignment"
                                        className="text-sm font-medium cursor-pointer block"
                                    >
                                        Auto Assignment
                                    </Label>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        Automatically assign tickets to the nearest available agent
                                    </p>
                                </div>
                            </div>
                            <Switch
                                id="auto-assignment"
                                checked={autoAssignmentParameters.is_auto_dispatch_enabled}
                                onCheckedChange={(checked) => onAutoAssignmentParameterChange("auto_assignement", "is_auto_dispatch_enabled", checked)}
                                className="flex-shrink-0 cursor-pointer"
                            />
                        </div>

                        {/* Location types */}
                        <div className="space-y-3 ml-6 pl-3 border-l-2 border-muted-foreground/20">
                            {/* Base Location */}
                            <div className={cn("flex items-start justify-between gap-2 py-2 transition-opacity", !autoAssignmentParameters.is_auto_dispatch_enabled && "opacity-50")}>
                                <div className="flex items-start gap-3 flex-1 min-w-0">
                                    <Home className={cn("h-5 w-5 flex-shrink-0 mt-0.5", autoAssignmentParameters.is_auto_dispatch_enabled ? "text-primary" : "text-muted-foreground")} />
                                    <div className="flex-1 min-w-0">
                                        <Label
                                            htmlFor="base-location"
                                            className={cn(
                                                "text-sm font-medium cursor-pointer block",
                                                !autoAssignmentParameters.is_auto_dispatch_enabled && "cursor-not-allowed"
                                            )}
                                        >
                                            Base location of Field Agent
                                        </Label>
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            Uses the field agent’s registered base location to determine proximity for assignment.
                                        </p>
                                    </div>
                                </div>
                                <Switch
                                    id="base-location"
                                    checked={autoAssignmentParameters.based_on_base_location}
                                    onCheckedChange={(checked) => onSwitchValueChange(checked, 'base')}
                                    disabled={!autoAssignmentParameters.is_auto_dispatch_enabled}
                                    className={cn("flex-shrink-0 cursor-pointer", !autoAssignmentParameters.is_auto_dispatch_enabled && "cursor-not-allowed")}
                                />
                            </div>

                            {/* Base and Current Location */}
                            <div className={cn("flex items-start justify-between gap-2 py-2 transition-opacity", !autoAssignmentParameters.is_auto_dispatch_enabled && "opacity-50")}>
                                <div className="flex items-start gap-3 flex-1 min-w-0">
                                    <Navigation className={cn("h-5 w-5 flex-shrink-0 mt-0.5", autoAssignmentParameters.is_auto_dispatch_enabled ? "text-primary" : "text-muted-foreground")} />
                                    <div className="flex-1 min-w-0">
                                        <Label
                                            htmlFor="both-location"
                                            className={cn(
                                                "text-sm font-medium cursor-pointer block",
                                                !autoAssignmentParameters.is_auto_dispatch_enabled && "cursor-not-allowed"
                                            )}
                                        >
                                            Base and Current location of Field Agent
                                        </Label>
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            Considers both the agent’s base location and real-time current location to find the closest available agent.
                                        </p>
                                    </div>
                                </div>
                                <Switch
                                    id="both-location"
                                    checked={autoAssignmentParameters.based_on_both_location}
                                    onCheckedChange={(checked) => onSwitchValueChange(checked, 'both')}
                                    disabled={!autoAssignmentParameters.is_auto_dispatch_enabled}
                                    className={cn("flex-shrink-0 cursor-pointer", !autoAssignmentParameters.is_auto_dispatch_enabled && "cursor-not-allowed")}
                                />
                            </div>

                            {autoAssignmentParameters.based_on_both_location && <Card className="max-w-3xl">
                                <CardContent className="space-y-6">
                                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                                        {Object.entries(radius).map(([key, value], index) => (
                                            <div key={key} className="space-y-1">
                                                <Label>
                                                    Radius {index + 1}
                                                </Label>
                                                <div className="flex items-center gap-2">
                                                    <Input
                                                        value={value}
                                                        onChange={(e) => handleChange(key, e.target.value)}
                                                        placeholder="0"
                                                    />
                                                    <span className="text-sm text-muted-foreground">
                                                        Miles
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {error && (
                                        <p className="text-sm text-red-500">
                                            {error}
                                        </p>
                                    )}
                                </CardContent>
                            </Card>}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
