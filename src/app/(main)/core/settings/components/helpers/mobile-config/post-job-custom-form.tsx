"use client";

import { useEffect, useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { uploadLogo } from "../../../services";
import Image from "next/image";

type Props = {
    value: any; // work_complete
    isResolveWithRFC: boolean;
    onRFCChange: (v: boolean) => void;
    onSave: (wc: any, rfc: boolean) => Promise<void>;
    canEditRFC: boolean;            // 🔥 NEW

    onChange: (v: any) => void;
    onClose: () => void;
};

/* ---------------- FIELD CONFIGS ---------------- */

const ISSUE_INFO_FIELD_CONFIG = {
    is_issue_description_enabled: { label: "Service Description", disabled: false },
    is_issue_subject_enabled: { label: "Subject", disabled: true },
    is_issue_created_enabled: { label: "Reported Date", disabled: false },
    is_issue_godesk_id_enabled: { label: "GoDeskless ID", disabled: false },
    is_expected_start_time_enabled: { label: "Expected Start Time", disabled: false },
    is_expected_end_time_enabled: { label: "Expected End Time", disabled: false },
    is_parent_ticket_enabled: { label: "Parent Ticket CRM Number", disabled: false },
    is_crm_id_enabled: { label: "Child Ticket CRM Number", disabled: false },
} as const;

type IssueInfoKey = keyof typeof ISSUE_INFO_FIELD_CONFIG;

const LOGISTIC_FIELD_CONFIG = {
    is_part_name_enabled: { label: "Part Name", disabled: false },
    is_part_num_enabled: { label: "Part Number", disabled: false },
    is_serial_num_enabled: { label: "Serial Number", disabled: false },
    is_count_enabled: { label: "Count", disabled: false },
} as const;

type LogisticKey = keyof typeof LOGISTIC_FIELD_CONFIG;

const WORK_DONE_FIELD_CONFIG = {
    is_mission_status_enabled: { label: "Mission Status", disabled: false },
    is_work_done_note_enabled: { label: "Notes", disabled: false },
    is_customer_satisfied_enabled: { label: "Customer Satisfied", disabled: false },
} as const;

type WorkDoneKey = keyof typeof WORK_DONE_FIELD_CONFIG;


const WORK_DONE_TIME_CONFIG = {
    is_start_work_time_enabled: { label: "Start Work Time" },
    is_end_work_time_enabled: { label: "End Work Time" },
    is_start_travel_time_enabled: { label: "Start Travel Time" },
    is_end_travel_time_enabled: { label: "End Travel Time" },
    // is_travel_time_enabled: { label: "Total Travel Time" },
} as const;

type WorkDoneTimeKey = keyof typeof WORK_DONE_TIME_CONFIG;

/* ---------------- COMPONENT ---------------- */

export default function CustomFormDialog({
    value,
    isResolveWithRFC,
    onSave,
    canEditRFC,            // 🔥 NEW
    onRFCChange,
    onChange,
    onClose,
}: Props) {
    // ✅ Local draft state (CRITICAL)
    const [draftWC, setDraftWC] = useState(value);
    const [draftRFC, setDraftRFC] = useState(isResolveWithRFC);
    const [saving, setSaving] = useState(false);
    const [logoFile, setLogoFile] = useState<File | null>(null);
    const [logoPreview, setLogoPreview] = useState<string | null>(
        draftWC.customer_logo || null
    );

    const [sectionEnabled, setSectionEnabled] = useState({
        customer: value?.is_customer_details_enabled ?? true,
        issue: value?.is_issue_info_enabled ?? true,
        workDone: value?.is_work_done_enabled ?? true,
        logistics: value?.is_logistics_enabled ?? true,
    });

    useEffect(() => {
        setSectionEnabled({
            customer: value?.is_customer_details_enabled ?? true,
            issue: value?.is_issue_info_enabled ?? true,
            workDone: value?.is_work_done_enabled ?? true,
            logistics: value?.is_logistics_enabled ?? true,
        });
    }, [value]);

    useEffect(() => {
        setDraftWC(value);
        setDraftRFC(isResolveWithRFC);
        setLogoFile(null);
        setLogoPreview(value?.customer_logo || null);
    }, [value, isResolveWithRFC]);

    useEffect(() => {
        return () => {
            if (logoPreview?.startsWith("blob:")) {
                URL.revokeObjectURL(logoPreview);
            }
        };
    }, [logoPreview]);
    const imageSrc = logoPreview ?? draftWC.customer_logo;

    function onLogoSelect(file: File) {
        setLogoFile(file);

        const preview = URL.createObjectURL(file);
        setLogoPreview(preview);
    }
    function truncateFileName(fileName: string, maxLength = 20) {
        const lastDotIndex = fileName.lastIndexOf(".");

        if (lastDotIndex === -1) {
            // no extension
            return fileName.length > maxLength
                ? fileName.slice(0, maxLength) + "..."
                : fileName;
        }

        const name = fileName.slice(0, lastDotIndex);
        const ext = fileName.slice(lastDotIndex);

        if (name.length <= maxLength) return fileName;

        return `${name.slice(0, maxLength)}...${ext}`;
    }
    const FILE_EXTENSIONS = [
        "jpeg", "jpg", "png",
    ];
    const ACCEPT_STRING = FILE_EXTENSIONS.map(ext => `.${ext}`).join(",");
    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-h-[75vh] overflow-y-auto px-2">

            {/* CUSTOMER */}
            <Section title="Customer Section" enabled={sectionEnabled.customer} disabled={true}
                onToggle={(v) =>
                    setSectionEnabled((s) => ({ ...s, customer: v }))
                }>
                <CheckboxRow label="Name" checked disabled />
                <CheckboxRow label="Contact Number" checked disabled />
                <CheckboxRow label="Email Address" checked disabled />
                <CheckboxRow
                    label="Address"
                    checked={draftWC.customer_details?.is_address_enabled ?? ""}
                    onChange={(v) =>
                        setDraftWC({
                            ...draftWC,
                            customer_details: {
                                ...draftWC.customer_details,
                                is_address_enabled: v ?? "",
                            },
                        })
                    }
                />
            </Section>

            {/* ISSUE INFO */}
            <Section title="Issue Information" enabled={sectionEnabled.issue} disabled={true}
                onToggle={(v) =>
                    setSectionEnabled((s) => ({ ...s, issue: v }))
                }>
                {(Object.keys(ISSUE_INFO_FIELD_CONFIG) as IssueInfoKey[]).map((key) => {
                    const field = ISSUE_INFO_FIELD_CONFIG[key];
                    return (
                        <CheckboxRow
                            key={key}
                            label={field.label}
                            checked={draftWC?.issue_info[key] ?? 0}
                            // checked={draftWC?.issue_info?.[key]}
                            disabled={field.disabled}
                            onChange={(v) =>
                                setDraftWC({
                                    ...draftWC,
                                    issue_info: {
                                        ...draftWC.issue_info,
                                        [key]: v,
                                    },
                                })
                            }
                        />
                    );
                })}
            </Section>

            {/* WORK DONE */}
            {/* WORK DONE */}
            <Section title="Work Done" enabled={sectionEnabled.workDone}
                onToggle={(v) =>
                    setSectionEnabled((s) => ({ ...s, workDone: v }))
                }>
                {/* Existing fields (if any) */}
                {(Object.keys(WORK_DONE_FIELD_CONFIG) as WorkDoneKey[]).map((key) => {
                    const field = WORK_DONE_FIELD_CONFIG[key];
                    return (
                        <CheckboxRow
                            key={key}
                            label={field.label}
                            checked={draftWC[key]}
                            disabled={field.disabled}
                            onChange={(v) =>
                                setDraftWC({
                                    ...draftWC,
                                    [key]: v,
                                })
                            }
                        />
                    );
                })}

                {/* ✅ NEW TIME FIELDS */}
                {(Object.keys(WORK_DONE_TIME_CONFIG) as WorkDoneTimeKey[]).map((key) => {
                    const field = WORK_DONE_TIME_CONFIG[key];

                    return (
                        <CheckboxRow
                            key={key}
                            label={field.label}
                            checked={draftWC.work_done?.[key] ?? false}
                            onChange={(v) =>
                                setDraftWC({
                                    ...draftWC,
                                    work_done: {
                                        ...draftWC.work_done,
                                        [key]: v,
                                    },
                                })
                            }
                        />
                    );
                })}
            </Section>


            {/* LOGISTICS */}
            <Section title="Logistics Details" enabled={sectionEnabled.logistics}
                onToggle={(v) =>
                    setSectionEnabled((s) => ({ ...s, logistics: v }))
                }>
                {(Object.keys(LOGISTIC_FIELD_CONFIG) as LogisticKey[]).map((key) => {
                    const field = LOGISTIC_FIELD_CONFIG[key];
                    return (
                        <CheckboxRow
                            key={key}
                            label={field.label}
                            checked={draftWC?.logistic_data?.[key] ?? 0}
                            disabled={field.disabled}
                            onChange={(v) =>
                                setDraftWC({
                                    ...draftWC,
                                    logistic_data: {
                                        ...draftWC.logistic_data,
                                        [key]: v,
                                    },
                                })
                            }
                        />
                    );
                })}
            </Section>

            {/* RFC */}
            {/* <div className="col-span-full">
                <div className="flex items-center gap-2 pt-2">
                    <Checkbox
                        checked={draftRFC}
                        disabled={!canEditRFC}

                        onCheckedChange={(checked) => setDraftRFC(!!checked)}
                    />

                    <Label>Request for Closure</Label>

                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Info className="h-4 w-4 text-muted-foreground cursor-pointer" />
                            </TooltipTrigger>
                            <TooltipContent className="max-w-xs">
                                Send request to Field manager/Dispatcher for approval of the closure.
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                </div>
            </div> */}

            {/* LOGO */}
            {/* SUPPORT EMAIL */}
            <Section title="Support Email">
                <Input
                    className="w-80"
                    value={draftWC.support_email}
                    onChange={(e) =>
                        setDraftWC({
                            ...draftWC,
                            support_email: e.target.value,
                        })
                    }
                />
            </Section>
            {/* CUSTOMER LOGO */}
            <Section title="Customer Logo">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 col-span-full">
                    <div className="space-y-4">

                        <div className="flex gap-4">
                            <Input
                                type="number"
                                placeholder="Height"
                                value={draftWC.customer_logo_height}
                                onChange={(e) =>
                                    setDraftWC({
                                        ...draftWC,
                                        customer_logo_height: Number(e.target.value),
                                    })
                                }
                            />
                            <Input
                                type="number"
                                placeholder="Width"
                                value={draftWC.customer_logo_width}
                                onChange={(e) =>
                                    setDraftWC({
                                        ...draftWC,
                                        customer_logo_width: Number(e.target.value),
                                    })
                                }
                            />
                        </div>

                        {/* Upload */}
                        <Label className="border border-dashed rounded-lg p-4 cursor-pointer text-center text-sm text-muted-foreground hover:bg-muted">
                            <input
                                type="file"
                                accept={ACCEPT_STRING}
                                className="hidden"
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) onLogoSelect(file);
                                }}
                            />
                            {"Select a file"}

                        </Label>
                        {logoFile ? truncateFileName(logoFile.name) : ""}

                    </div>

                    {/* Preview */}
                    {imageSrc && (
                        <div className="relative">
                            <div className="relative h-32 w-full max-w-sm border rounded">
                                <Image
                                    alt="Customer logo"
                                    src={imageSrc}
                                    fill
                                    unoptimized
                                    className="object-contain"
                                />
                            </div>
                            {logoPreview?.startsWith("blob:") ?
                                <button
                                    type="button"
                                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 text-xs"
                                    onClick={() => {
                                        setLogoFile(null);
                                        setLogoPreview(null);
                                        // setDraftWC({
                                        //     ...draftWC,
                                        //     customer_logo: "",
                                        // });
                                    }}
                                >
                                    ✕
                                </button> : ""}
                        </div>
                    )}

                </div>
            </Section>
            {/* <Section title="Customer Logo">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 col-span-full">
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <Label htmlFor="logo-height">Height</Label>
                                <Input
                                    id="logo-height"
                                    type="number"
                                    value={draftWC.customer_logo_height}
                                    onChange={(e) =>
                                        setDraftWC({
                                            ...draftWC,
                                            customer_logo_height: Number(e.target.value),
                                        })
                                    }
                                />
                            </div>

                            <div className="space-y-1">
                                <Label htmlFor="logo-width">Width</Label>
                                <Input
                                    id="logo-width"
                                    type="number"
                                    value={draftWC.customer_logo_width}
                                    onChange={(e) =>
                                        setDraftWC({
                                            ...draftWC,
                                            customer_logo_width: Number(e.target.value),
                                        })
                                    }
                                />
                            </div>
                        </div>
                    </div>

                    {draftWC.customer_logo && (
                        <img
                            src={draftWC.customer_logo}
                            className="max-h-32 rounded border object-contain self-start"
                        />
                    )}
                </div>
            </Section> */}

            {/* FOOTER */}
            <div className="flex justify-end gap-4  col-span-full">
                <Button variant="outline" onClick={() => {
                    onClose(),
                        setLogoFile(null);
                    setLogoPreview(null);
                }}>
                    Cancel
                </Button>
                {/* <Button
                    onClick={() => {
                        onChange(draftWC);      // ✅ commit work_complete
                        onRFCChange(draftRFC);  // ✅ commit RFC
                        onClose();
                    }}
                >
                    Ok
                </Button> */}
                <Button
                    onClick={async () => {
                        let finalWC = { ...draftWC };
                        const token = localStorage.getItem("token");

                        // 🔥 SAVE SECTION ENABLE FLAGS
                        finalWC.is_customer_details_enabled = sectionEnabled.customer;
                        finalWC.is_issue_info_enabled = sectionEnabled.issue;
                        finalWC.is_work_done_enabled = sectionEnabled.workDone;
                        finalWC.is_logistics_enabled = sectionEnabled.logistics;

                        // 🔥 Upload logo if selected
                        if (logoFile) {
                            const res = await uploadLogo(token ?? "", logoFile);
                            const link = res.data?.[0]?.attachment;
                            if (link) {
                                finalWC.customer_logo = link;
                            }
                        }

                        await onSave(finalWC, draftRFC);
                        onClose();
                    }}
                >
                    Ok
                </Button>


            </div>
        </div>
    );
}

/* ---------------- HELPERS ---------------- */

function Section({
    title,
    enabled,
    onToggle,
    disabled = false,
    children,
}: {
    title: string;
    enabled?: boolean;               // ✅ optional
    onToggle?: (v: boolean) => void; // ✅ optional
    children: React.ReactNode;
    disabled?: boolean;
}) {
    const isToggleable = typeof enabled === "boolean" && !!onToggle;

    return (
        <div className="space-y-4">
            {isToggleable ? (
                // ✅ Checkbox header
                <label className="flex items-center gap-2 font-semibold">
                    <Checkbox
                        disabled={disabled}
                        checked={enabled}
                        onCheckedChange={(v) => onToggle(!!v)}
                    />
                    {title}
                </label>
            ) : (
                // ✅ Normal header
                <h4 className="text-sm font-semibold">{title}</h4>
            )}

            {/* Show children always if not toggleable, else only when enabled */}
            {(!isToggleable || enabled) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                    {children}
                </div>
            )}
        </div>
    );
}


function CheckboxRow({
    label,
    checked,
    disabled,
    onChange,
}: {
    label: string;
    checked: boolean;
    disabled?: boolean;
    onChange?: (v: boolean) => void;
}) {
    return (
        <label className="flex items-center gap-3 text-sm">
            <Checkbox
                checked={checked}
                disabled={disabled}
                onCheckedChange={(v) => onChange?.(!!v)}
                className="scale-80"   // 👈 SMALLER CONTENT CHECKBOX

            />
            <span className={disabled ? "text-muted-foreground" : ""}>
                {label}
            </span>
        </label>
    );
}
