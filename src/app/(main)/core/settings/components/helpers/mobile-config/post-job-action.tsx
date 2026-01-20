"use client";

import { useState, useEffect } from "react";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import CustomFormDialog from "./post-job-custom-form";

type Props = {
    job_resolve: any;
    onChange: (v: any) => void;
    onSaveJobResolve: (v: any) => Promise<void>;
    onLocalChange: (v: any) => void;

};

export default function PostJobAction({ job_resolve, onChange, onLocalChange, onSaveJobResolve }: Props) {
    const [open, setOpen] = useState(false);
    type ResolveUI = "signature" | "custom_form" | "rfc";

    const [localResolveWith, setLocalResolveWith] = useState<ResolveUI>(() => {
        if (job_resolve.is_resolve_with === "signature") return "signature";

        // custom_form
        return job_resolve.work_complete?.is_rfc_approval_enabled
            ? "rfc"
            : "custom_form";
    });

    type ResolveBackend = "signature" | "custom_form";


    useEffect(() => {
        if (job_resolve.is_resolve_with === "signature") {
            setLocalResolveWith("signature");
        } else {
            setLocalResolveWith(
                job_resolve.work_complete?.is_rfc_approval_enabled
                    ? "rfc"
                    : "custom_form"
            );
        }
    }, [
        job_resolve.is_resolve_with,
        job_resolve.work_complete?.is_rfc_approval_enabled,
    ]);






    type ResolveType = "signature" | "custom_form";

    function buildJobResolve(
        prev: any,
        mode: "signature" | "custom_form",
        rfcEnabled: boolean
    ) {
        if (mode === "signature") {
            return {
                ...prev,
                is_resolve_with: "signature",
                is_resolve_with_signature: true,
                is_resolve_with_custom_form: false,
                is_resolve_with_rfc: false,
                work_complete: prev.work_complete,
            };
        }

        // custom_form (RFC ON or OFF)
        return {
            ...prev,
            is_resolve_with: "custom_form",
            is_resolve_with_signature: false,
            is_resolve_with_custom_form: true,
            is_resolve_with_rfc: rfcEnabled,
            work_complete: {
                ...(prev.work_complete ?? {}),
                is_rfc_approval_enabled: rfcEnabled,
            },
        };
    }




    return (
        <Card>
            <CardHeader>
                <CardTitle>Post Job Action</CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
                <RadioGroup
                    value={localResolveWith}
                    onValueChange={(val: ResolveUI) => {
                        setLocalResolveWith(val);

                        let updated;

                        if (val === "signature") {
                            updated = buildJobResolve(job_resolve, "signature", false);
                        } else if (val === "custom_form") {
                            updated = buildJobResolve(job_resolve, "custom_form", false);
                        } else {
                            // RFC
                            updated = buildJobResolve(job_resolve, "custom_form", true);
                        }

                        onChange(updated);

                        // if (val !== "signature") {
                        //     setOpen(true);
                        // }
                    }}
                >
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="signature" id="signature" />

                        <Label htmlFor="signature">Signature</Label>

                    </div>

                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="custom_form" id="custom_form" />
                        <div onClick={() => setOpen(true)}>
                            <Label htmlFor="custom_form">Custom Form</Label>
                        </div>
                    </div>

                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="rfc" id="rfc" />
                        <div onClick={() => setOpen(true)}>
                            <Label htmlFor="rfc">Request for Closure</Label>
                        </div>
                    </div>
                </RadioGroup>



                {/* 
                <RadioGroup
                    value={localResolveWith}
                    onValueChange={(val) => {
                        if (val !== "signature" && val !== "custom_form") return;

                        setLocalResolveWith(val);

                        const updated = buildJobResolve(job_resolve, val);
                        console.log("updatedupdatedupdatedupdated", updated);
                        onChange(updated);

                        if (val === "custom_form") {
                            setOpen(true);
                        }
                    }}
                >

                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="signature" id="signature" />
                        <Label htmlFor="signature">Signature</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="custom_form" id="custom_form" />
                        <Label htmlFor="custom_form">Custom Form</Label>
                    </div>


                </RadioGroup> */}


                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogContent className="w-[80vw] max-w-[80vw] sm:w-[70vw] sm:max-w-[70vw] max-h-[85vh] overflow-hidden">
                        <DialogHeader>
                            <DialogTitle>Custom Form Fields</DialogTitle>
                        </DialogHeader>

                        <CustomFormDialog
                            value={job_resolve.work_complete}
                            isResolveWithRFC={job_resolve.is_resolve_with_rfc}
                            canEditRFC={job_resolve.is_resolve_with === "custom_form"}

                            onRFCChange={(v) =>
                                onChange({
                                    ...job_resolve,
                                    is_resolve_with_rfc: v,
                                })
                            }
                            onSave={async (wc, rfc) => {
                                const updated = {
                                    ...job_resolve,
                                    work_complete: wc,
                                    is_resolve_with_rfc: rfc,
                                };

                                await onSaveJobResolve(updated); // 🔥 API
                                onLocalChange(updated);          // 🔥 sync UI
                                setOpen(false);                  // 🔥 close AFTER success
                            }}
                            onChange={(v) =>
                                onChange({
                                    ...job_resolve,
                                    work_complete: v,
                                })
                            }
                            onClose={() => setOpen(false)}
                        />
                    </DialogContent>
                </Dialog>
            </CardContent>
        </Card>
    );
}
