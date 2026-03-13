"use client";

import { Label } from "@/components/ui/label";
import { AlertCircle, CheckCircle2, Database } from "lucide-react";
import { CrmItem } from "../../types/server-config";
import { Card, CardContent } from "@/components/ui/card";

interface YourCrmSectionProps {
    crmList: CrmItem[];
}

export function YourCrmSection({
    crmList,
}: YourCrmSectionProps) {
    const selectedCRM = crmList.find(crm => crm.value)?.crm;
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
                                <Database className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                                <div className="flex-1 min-w-0">
                                    <Label
                                        className="text-sm font-medium block"
                                    >
                                        Your CRM
                                    </Label>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        View the CRM system currently connected for syncing tickets, customer data, and service requests.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Your CRM */}
                        <div className="space-y-3 ml-6 pl-3 border-l-2 border-muted-foreground/20">
                            {/* <RadioGroup
                                value={selectedCRM}
                                className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4"
                            >
                                {crmList.map((crm) => (
                                    <div key={crm.crm} className="flex items-center space-x-2">
                                        <RadioGroupItem
                                            value={crm.crm}
                                            id={crm.crm}
                                            disabled
                                        />
                                        <Label htmlFor={crm.crm} className="text-sm text-muted-foreground">
                                            {crm.crm}
                                        </Label>
                                    </div>
                                ))}
                            </RadioGroup> */}
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                {crmList.map((crm) => (
                                    <Card
                                        key={crm.crm}
                                        className={`relative p-3 transition ${crm.value ? "border-primary bg-muted" : "opacity-70"}`}
                                    >
                                        <CardContent className="flex items-center justify-between p-0">
                                            <span className="text-sm font-medium">{crm.crm}</span>

                                            {crm.value && (
                                                <CheckCircle2 className="h-4 w-4 text-primary" />
                                            )}
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}