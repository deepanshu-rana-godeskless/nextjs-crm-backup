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
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "radix-ui";
import { Switch } from "@/components/ui/switch";

type Props = {
    job_resolve: any;
    noteAsSignature: boolean;
    onNoteAsSignatureChange: (v: boolean) => void;
    onChange: (v: any) => void;
    onSaveJobResolve: (v: any) => Promise<void>;
    onLocalChange: (v: any) => void;
    pdfPreview: string

};

export default function PostJobAction({ job_resolve, noteAsSignature, onNoteAsSignatureChange, onChange, onLocalChange, onSaveJobResolve, pdfPreview }: Props) {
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
    const [openPreview, setOpenPreview] = useState(false);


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
                    className="pl-6"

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
                    <Label
                        className="cursor-pointer text-blue-600 hover:underline dark:text-blue-400 pl-6"
                        onClick={() => setOpenPreview(true)}
                    >
                        <i>Preview</i>
                    </Label>
                </RadioGroup>

                <div className="flex items-center gap-2 pt-4">
                    <Label>Note as Signature</Label>
                    <Switch
                        checked={noteAsSignature && job_resolve.is_resolve_with !== "signature"}
                        disabled={job_resolve.is_resolve_with === "signature"}
                        onCheckedChange={(v) => onNoteAsSignatureChange(!!v)}
                    />


                </div>
                <Dialog open={openPreview} onOpenChange={setOpenPreview}>
                    <DialogContent className="
                        w-300
                        h-150
                        p-5
                    ">
                        <DialogTitle>SCR Form Preview</DialogTitle>
                        <iframe
                            className="w-115 h-135 border-0"
                            srcDoc={pdfPreview}
                            sandbox=""
                        />
                    </DialogContent>
                </Dialog>

                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogContent className="w-[80vw] max-w-[80vw] sm:w-[70vw] sm:max-w-[70vw] max-h-[85vh] overflow-hidden">
                        <DialogHeader>
                            <DialogTitle>Custom Form Fields</DialogTitle>
                        </DialogHeader>

                        <div className="text-slate-500 text-sm font-medium">
                            Please select the fields which you want to display in SCR form.
                        </div>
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

                                await onSaveJobResolve(updated);
                                onLocalChange(updated);
                                setOpen(false);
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
        </Card >
    );
}
