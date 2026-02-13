"use client";

import { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import CustomFormDialog from "./post-job-custom-form";
import { SECTION_NOTES } from "../../../lib/note";

type Props = {
    job_resolve: any;
    noteAsSignature: boolean;
    onNoteAsSignatureChange: (v: boolean) => void;
    onChange: (v: any) => void;
    onLocalChange: (v: any) => void;
    onSaveJobResolve: (v: any) => Promise<void>;
    pdfPreview: string;
};

export default function PostJobAction({
    job_resolve,
    noteAsSignature,
    onNoteAsSignatureChange,
    onChange,
    onLocalChange,
    onSaveJobResolve,
    pdfPreview,
}: Props) {
    const [open, setOpen] = useState(false);
    const [openPreview, setOpenPreview] = useState(false);

    type ResolveUI = "signature" | "custom_form" | "rfc";

    const [localResolveWith, setLocalResolveWith] = useState<ResolveUI>(() => {
        if (job_resolve.is_resolve_with === "signature") return "signature";
        return job_resolve.work_complete?.is_rfc_approval_enabled
            ? "rfc"
            : "custom_form";
    });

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
    const note = SECTION_NOTES.postJob;
    return (
        <div className="py-6 border-b last:border-b-0">
            <div className="flex flex-col md:flex-row md:items-start gap-6">
                {/* ================= LEFT COLUMN ================= */}
                <div className="flex-shrink-0 md:w-1/3">
                    <h3 className="text-base font-semibold mb-2">Post Job Actions</h3>
                    <p className="text-sm text-muted-foreground">
                        Define how a job should be resolved once work is completed.
                    </p>
                    {note && (
                        <div className="mt-6 p-3 rounded-md bg-yellow-50 dark:bg-yellow-950/30 border border-yellow-200 dark:border-yellow-800">
                            <div className="text-xs text-yellow-700 dark:text-yellow-400 space-y-1">
                                <p className="font-medium mb-2">Note:</p>
                                <ol className="list-decimal list-inside space-y-1 pl-1">
                                    {note.points.map((point, idx) => (
                                        <li key={idx}>{point}</li>
                                    ))}
                                </ol>
                            </div>
                        </div>
                    )}
                </div>

                {/* ================= RIGHT COLUMN ================= */}
                <div className="flex-1 space-y-6 md:pl-10">
                    {/* ================= RESOLVE OPTIONS ================= */}
                    <RadioGroup
                        className="space-y-3"
                        value={localResolveWith}
                        onValueChange={(val: ResolveUI) => {
                            setLocalResolveWith(val);

                            let updated;
                            if (val === "signature") {
                                updated = buildJobResolve(job_resolve, "signature", false);
                            } else if (val === "custom_form") {
                                updated = buildJobResolve(job_resolve, "custom_form", false);
                            } else {
                                updated = buildJobResolve(job_resolve, "custom_form", true);
                            }

                            onChange(updated);
                        }}
                    >


                        <div className="flex items-center gap-3">
                            <RadioGroupItem value="signature" id="signature" className="border-2 border-muted-foreground data-[state=checked]:border-primary"
                            />
                            <div className="flex flex-col gap-1 items-start">
                                <Label htmlFor="signature">Signature</Label>
                                <p className="text-xs text-muted-foreground">
                                    Requires a hand-drawn or digital signature to close the task.
                                </p>
                            </div>
                        </div>


                        <div className="flex items-center gap-3" >
                            <RadioGroupItem value="custom_form" id="custom_form" className="border-2 border-muted-foreground data-[state=checked]:border-primary"
                            />
                            <div className="flex flex-col gap-1 items-start" onClick={() => setOpen(true)}>
                                <Label htmlFor="custom_form">SCR Form</Label>
                                <p className="text-xs text-muted-foreground">
                                    Submit a SCR or custom form with additional job data.
                                </p>
                            </div>
                        </div>

                        {/* <div
                            className="flex items-center gap-3 cursor-pointer"
                            onClick={() => setOpen(true)}
                        >
                            <RadioGroupItem value="custom_form" id="custom_form" />
                            <Label htmlFor="custom_form">Custom Form</Label>
                        </div> */}

                        <div className="flex items-center gap-3" >
                            <RadioGroupItem value="rfc" id="rfc" className="border-2 border-muted-foreground data-[state=checked]:border-primary"
                            />
                            <div className="flex flex-col gap-1 items-start" onClick={() => setOpen(true)}>
                                <Label htmlFor="rfc">Request for Closure</Label>
                                <p className="text-xs text-muted-foreground">
                                    Enable technicians to request job closure approval.
                                </p>
                            </div>
                        </div>

                        {/* <div
                            className="flex items-center gap-3 cursor-pointer"
                            onClick={() => setOpen(true)}
                        >
                            <RadioGroupItem value="rfc" id="rfc" />
                            <Label htmlFor="rfc">Request for Closure</Label>
                        </div> */}

                        <Label
                            className="cursor-pointer text-blue-600 hover:underline dark:text-blue-400 ml-6"
                            onClick={() => setOpenPreview(true)}
                        >
                            <i>Preview</i>
                        </Label>
                    </RadioGroup>

                    {/* <Separator /> */}

                    {/* ================= NOTE AS SIGNATURE ================= */}
                    {/* Commented temporary as it doesnt need RN */}

                    {/* <div className="flex items-center justify-between gap-4">
                        <Label>Note as Signature</Label>
                        <Switch
                            checked={
                                noteAsSignature &&
                                job_resolve.is_resolve_with !== "signature"
                            }
                            disabled={job_resolve.is_resolve_with === "signature"}
                            onCheckedChange={(v) => onNoteAsSignatureChange(!!v)}
                        />
                    </div> */}
                </div>
            </div >

            {/* ================= PREVIEW DIALOG ================= */}
            < Dialog open={openPreview} onOpenChange={setOpenPreview} >
                <DialogContent className="
                        w-[55vw]
                        max-w-[55vw]
                        sm:w-[55vw]
                        sm:max-w-[50vw]
                        h-[80vh]
                        max-h-[80vh]
                        p-4
                        ">
                    <div className="border-b px-4 py-3">
                        <DialogTitle>SCR Form Preview</DialogTitle>
                    </div>
                    <div className="flex-1 h-full w-[48vw] overflow-auto">
                        <iframe
                            className="w-[50vw] h-[80vh] border-0"
                            srcDoc={pdfPreview}
                            sandbox=""
                        />
                    </div>
                </DialogContent>
            </Dialog >

            {/* ================= CUSTOM FORM DIALOG ================= */}
            < Dialog open={open} onOpenChange={setOpen} >
                <DialogContent className="w-[90vw] max-w-[90vw] sm:w-[70vw] sm:max-w-[70vw] max-h-[110vh] overflow-hidden">
                    <DialogHeader className="dark:bg-primary">
                        <DialogTitle className="border-b pb-3">Custom Form Fields</DialogTitle>
                    </DialogHeader>

                    <div className="text-slate-500 text-sm font-medium ">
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
            </Dialog >
        </div >
    );
}
