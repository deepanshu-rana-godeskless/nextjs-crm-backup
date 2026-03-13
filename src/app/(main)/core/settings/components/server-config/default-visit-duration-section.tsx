"use client";

import { Label } from "@/components/ui/label";
import { AlertCircle, Clock } from "lucide-react";
import { DefaultVisitDuration } from "../../types/server-config";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMemo, useState } from "react";

interface DefaultVisitDurationProps {
    defaultVisitDuration: DefaultVisitDuration;
    onDefaultVisitDurationChange: (value: number) => void;
}

export function DefaultVisitDurationSection({
    defaultVisitDuration,
    onDefaultVisitDurationChange,
}: DefaultVisitDurationProps) {
    const [selected, setSelected] = useState(defaultVisitDuration.visit_time_interval.toString()) // preselected value
    const convertMinutesToHours = (minutes: number) =>
        +(minutes / 60).toFixed(2)

    const visitDurations = useMemo(() => {
        return Array.from({ length: 14 }, (_, i) => {
            const value = i < 3 ? (i + 1) * 30 : (i - 1) * 60

            const label = value > 90 ? `${convertMinutesToHours(value)} hrs` : `${value} mins`

            return { value, label }
        })
    }, [])

    const getUpdatedValue = (value: string) => {
        setSelected(value);
        onDefaultVisitDurationChange(Number(value));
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

                {/* Right Column: Sync Data CRM */}
                <div className="flex-1 space-y-4">
                    {/* Mode Selection */}
                    <div className="space-y-3">
                        <div className="flex items-start justify-between gap-4 py-2">
                            <div className="flex items-start gap-3 flex-1 min-w-0">
                                <Clock className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                                <div className="flex-1 min-w-0">
                                    <Label
                                        className="text-sm font-medium block"
                                    >
                                        Default Visit Duration
                                    </Label>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        Set the default time duration for field agent visits when scheduling service requests.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3 ml-6 pl-3 border-l-2 border-muted-foreground/20">
                            <div className={"flex items-start justify-between gap-2 py-2 transition-opacity"}>
                                <div className="flex items-start gap-3 flex-1 min-w-0">
                                    <Clock className={"h-5 w-5 flex-shrink-0 mt-0.5 text-primary"} />
                                    <div className="flex-1 min-w-0">
                                        <Label className={"text-sm font-medium block"}
                                        >
                                            Default Visit Duration
                                        </Label>
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            The duration applies to all types of scheduling actions except Auto-Schedule.
                                        </p>
                                    </div>
                                </div>
                                <Select value={selected} onValueChange={getUpdatedValue}>
                                    <SelectTrigger className="w-[220px]">
                                        <SelectValue placeholder="Select Visit Duration" />
                                    </SelectTrigger>

                                    <SelectContent>
                                        {visitDurations.map((duration) => (
                                            <SelectItem
                                                key={duration.value}
                                                value={duration.value.toString()}
                                            >
                                                {duration.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}