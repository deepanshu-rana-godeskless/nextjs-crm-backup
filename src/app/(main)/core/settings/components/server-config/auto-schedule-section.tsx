"use client";

import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { AlertCircle, Bot, Users, Send } from "lucide-react";
import { AutoScheduleParameters, serverConfig } from "../../types/server-config";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";

interface AutoScheduleSectionProps {
    autoScheduleParameters: AutoScheduleParameters;
    onAutoScheduleParameterChange: (section: keyof serverConfig, parameter: keyof AutoScheduleParameters, value: boolean | null | number) => void;
    onValidationError: (isError: boolean) => void;
}

export function AutoScheduleSection({
    autoScheduleParameters,
    onAutoScheduleParameterChange,
    onValidationError
}: AutoScheduleSectionProps) {
    const [values, setValues] = useState({
        include_rating: 0,
        schedule_work_order_for_time: 0,
        schedule_work_order_after_time: 0,
        send_work_order_to_how_many_fr: 0
    })
    const [errors, setErrors] = useState<any>({})

    useEffect(() => {
        setValues({
            include_rating: autoScheduleParameters.include_rating,
            schedule_work_order_for_time: autoScheduleParameters.schedule_work_order_for_time,
            schedule_work_order_after_time: autoScheduleParameters.schedule_work_order_after_time,
            send_work_order_to_how_many_fr: autoScheduleParameters.send_work_order_to_how_many_fr ?? 0
        })
    }, [autoScheduleParameters]);

    const validateField = (name: string, value: number) => {
        let message = "";
        const num = value;

        switch (name) {
            case "include_rating":
                if (!num || num < 0 || num > 5) {
                    message = "Please provide Rating between 0 to 5 only";
                }
                break;

            case "schedule_work_order_for_time":
                if (num < 30 || num > 240) {
                    message = "Please provide time between 30 to 240 (4 hrs)";
                }
                break;

            case "schedule_work_order_after_time":
                if (num <= 30) {
                    message = "Time should be more than 30";
                }
                break;

            case "send_work_order_to_how_many_fr":
                if (!num || num < 3 || num > 15) {
                    message = "Please provide number between 3 to 15";
                }
                break;

            default:
                break;
        }

        const updated = {
            ...errors,
            [name]: message
        }

        setErrors(updated);
        hasErrors(updated);
    };

    const handleChange = (key: string, value: string) => {

        // allow only numbers
        if (!/^\d*\.?\d*$/.test(value)) return

        const updated = {
            ...values,
            [key]: value
        }
        setValues(updated)
        onAutoScheduleParameterChange("auto_schedule_from_iframe_button", key as keyof AutoScheduleParameters, Number(value));
        validateField(key, Number(value))
    }

    const onIgnoreConditionChange = (checked: boolean) => {
        if (checked) {
            setValues((prev: any) => ({
                ...prev,
                ['send_work_order_to_how_many_fr']: 0
            }))
            const updated = {
                ...errors,
                ['send_work_order_to_how_many_fr']: ''
            }
            setErrors(updated);
            hasErrors(updated);
        } else {
            validateField('send_work_order_to_how_many_fr', values.send_work_order_to_how_many_fr);
        }
        onAutoScheduleParameterChange("auto_schedule_from_iframe_button", "send_work_order_to_how_many_fr", checked ? null : values.send_work_order_to_how_many_fr);
    }

    const hasErrors = (data: any) => {
        const isError = Object.values(data).some(error => error !== "");
        onValidationError(isError);
    };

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

                {/* Right Column: Field Agent Assignment Options */}
                <div className="flex-1 space-y-4">
                    <div className="space-y-3">
                        <div className="flex items-start justify-between gap-4 py-2">
                            <div className="flex items-start gap-3 flex-1 min-w-0">
                                <Bot className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                                <div className="flex-1 min-w-0">
                                    <Label className="text-sm font-medium block"
                                    >
                                        Auto Schedule based on
                                    </Label>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        Automatically assign work orders to field agents based on configured rules and availability.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3 ml-6 pl-3 border-l-2 border-muted-foreground/20">

                            <div className="grid md:grid-cols-2 gap-6 max-w-4xl">
                                {/* Min Rating */}
                                <div className="space-y-1">
                                    <Label>Min Field Agent Rating</Label>
                                    <Input
                                        value={values.include_rating}
                                        maxLength={3}
                                        inputMode="decimal"
                                        onChange={(e) => handleChange("include_rating", e.target.value)}
                                        placeholder="0.0"
                                    />
                                    {errors.include_rating && (
                                        <p className="text-sm text-red-500">{errors.include_rating}</p>
                                    )}
                                </div>
                                {/* Schedule After */}
                                <div className="space-y-1">
                                    <Label>Schedule Work Order after</Label>
                                    <div className="flex items-center gap-2">
                                        <Input
                                            value={values.schedule_work_order_after_time}
                                            maxLength={3}
                                            inputMode="numeric"
                                            onChange={(e) => handleChange("schedule_work_order_after_time", e.target.value)}
                                        />
                                        <span className="text-sm text-muted-foreground">Mins</span>
                                    </div>
                                    {errors.schedule_work_order_after_time && (
                                        <p className="text-sm text-red-500">{errors.schedule_work_order_after_time}</p>
                                    )}
                                </div>
                                {/* Duration */}
                                <div className="space-y-1">
                                    <Label>Schedule Work Order for the duration</Label>
                                    <div className="flex items-center gap-2">
                                        <Input
                                            value={values.schedule_work_order_for_time}
                                            maxLength={3}
                                            inputMode="numeric"
                                            onChange={(e) => handleChange("schedule_work_order_for_time", e.target.value)}
                                        />
                                        <span className="text-sm text-muted-foreground">Mins</span>
                                    </div>
                                    {errors.schedule_work_order_for_time && (
                                        <p className="text-sm text-red-500">{errors.schedule_work_order_for_time}</p>
                                    )}
                                </div>
                                {/* Send to Agents */}
                                <div className="space-y-1">
                                    <Label>Send Work Order to how many Field Agents</Label>
                                    <Input
                                        value={values.send_work_order_to_how_many_fr}
                                        maxLength={2}
                                        inputMode="numeric"
                                        onChange={(e) => handleChange("send_work_order_to_how_many_fr", e.target.value)}
                                    />
                                    {errors.send_work_order_to_how_many_fr && (
                                        <p className="text-sm text-red-500">{errors.send_work_order_to_how_many_fr}</p>
                                    )}
                                </div>
                            </div>

                            <div className={"flex items-start justify-between gap-2 py-2 transition-opacity"}>
                                <div className="flex items-start gap-3 flex-1 min-w-0">
                                    <Users className={"h-5 w-5 flex-shrink-0 mt-0.5 text-primary"} />
                                    <div className="flex-1 min-w-0">
                                        <Label
                                            htmlFor="all-field-agents"
                                            className={"text-sm font-medium cursor-pointer block"}
                                        >
                                            Include all Field Agents, if not found according to the above rating
                                        </Label>
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            If no agents match the rating criteria, the system will include all available field agents.
                                        </p>
                                    </div>
                                </div>
                                <Switch
                                    id="all-field-agents"
                                    checked={autoScheduleParameters.include_all_if_not_found}
                                    onCheckedChange={(checked) => onAutoScheduleParameterChange("auto_schedule_from_iframe_button", "include_all_if_not_found", checked)}
                                    className={"flex-shrink-0 cursor-pointer"}
                                />
                            </div>

                            <div className={"flex items-start justify-between gap-2 py-2 transition-opacity"}>
                                <div className="flex items-start gap-3 flex-1 min-w-0">
                                    <Send className={"h-5 w-5 flex-shrink-0 mt-0.5 text-primary"} />
                                    <div className="flex-1 min-w-0">
                                        <Label
                                            htmlFor="ignore-conditions"
                                            className={"text-sm font-medium cursor-pointer block"}
                                        >
                                            Send Work Order to Field Agent without considering any of the above conditions/data
                                        </Label>
                                        <p className="text-xs text-muted-foreground mt-0.5">
                                            Send work orders directly to field agents without applying rating or scheduling conditions.
                                        </p>
                                    </div>
                                </div>
                                <Switch
                                    id="ignore-conditions"
                                    checked={autoScheduleParameters.send_work_order_to_how_many_fr === null}
                                    onCheckedChange={(checked) => onIgnoreConditionChange(checked)}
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