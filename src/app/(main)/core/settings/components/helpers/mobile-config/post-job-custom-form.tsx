"use client";

import { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { uploadAttachment } from "../../../services";
import Image from "next/image";
import { Switch } from "@/components/ui/switch";

type Props = {
    value: any;
    isResolveWithRFC: boolean;
    onRFCChange: (v: boolean) => void;
    onSave: (wc: any, rfc: boolean) => Promise<void>;
    canEditRFC: boolean;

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
        <div className="grid grid-cols-1 lg:grid-cols-4 border border-border 
                max-h-[75vh] overflow-y-auto">

            {/* CUSTOMER */}
            <Section title="Customer Information" enabled={sectionEnabled.customer} disabled={true}
                onToggle={(v) =>
                    setSectionEnabled((s) => ({ ...s, customer: v }))
                }>
                <SwitchRow label="Name" checked disabled />
                <SwitchRow label="Contact Number" checked disabled />
                <SwitchRow label="Email Address" checked disabled />
                <SwitchRow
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
            <Section title="Ticket Information" enabled={sectionEnabled.issue} disabled={true}
                onToggle={(v) =>
                    setSectionEnabled((s) => ({ ...s, issue: v }))
                }>
                {(Object.keys(ISSUE_INFO_FIELD_CONFIG) as IssueInfoKey[]).map((key) => {
                    const field = ISSUE_INFO_FIELD_CONFIG[key];
                    return (
                        <SwitchRow
                            key={key}
                            label={field.label}
                            checked={draftWC?.issue_info[key] ?? 0}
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
            <Section title="Work Done" enabled={sectionEnabled.workDone}
                onToggle={(v) =>
                    setSectionEnabled((s) => ({ ...s, workDone: v }))
                }>
                {/* Existing fields (if any) */}
                {(Object.keys(WORK_DONE_FIELD_CONFIG) as WorkDoneKey[]).map((key) => {
                    const field = WORK_DONE_FIELD_CONFIG[key];
                    return (
                        <SwitchRow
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

                {/* NEW TIME FIELDS */}
                {(Object.keys(WORK_DONE_TIME_CONFIG) as WorkDoneTimeKey[]).map((key) => {
                    const field = WORK_DONE_TIME_CONFIG[key];

                    return (
                        <SwitchRow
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
                        <SwitchRow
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


            {/* CUSTOMER LOGO */}
            <div className="lg:col-span-2">
                <Section title="Logo for PDF">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-4">
                            <div className="flex gap-4">
                                {/* HEIGHT COLUMN */}
                                <div className="flex flex-col gap-1.5 flex-1">
                                    <Label htmlFor="logo-height" className="text-xs font-medium text-muted-foreground">
                                        Height (px)
                                    </Label>
                                    <Input
                                        id="logo-height"
                                        type="number"
                                        placeholder="Height"
                                        max="100"
                                        min="0"
                                        value={draftWC.customer_logo_height}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            if (val === "") {
                                                setDraftWC({ ...draftWC, customer_logo_height: 0 });
                                                return;
                                            }
                                            const clamped = Math.min(100, Math.max(0, Number(val)));
                                            setDraftWC({ ...draftWC, customer_logo_height: clamped });
                                        }}
                                    />
                                </div>

                                {/* WIDTH COLUMN */}
                                <div className="flex flex-col gap-1.5 flex-1">
                                    <Label htmlFor="logo-width" className="text-xs font-medium text-muted-foreground">
                                        Width (px)
                                    </Label>
                                    <Input
                                        id="logo-width"
                                        type="number"
                                        placeholder="Width"
                                        max="100"
                                        min="0"
                                        value={draftWC.customer_logo_width}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            if (val === "") {
                                                setDraftWC({ ...draftWC, customer_logo_width: 0 });
                                                return;
                                            }
                                            const clamped = Math.min(100, Math.max(0, Number(val)));
                                            setDraftWC({ ...draftWC, customer_logo_width: clamped });
                                        }}
                                    />
                                </div>
                            </div>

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
                                Select logo file (.png, .jpeg)
                            </Label>

                            {logoFile ? truncateFileName(logoFile.name) : ""}
                        </div>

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

                                {logoPreview?.startsWith("blob:") && (
                                    <button
                                        type="button"
                                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 text-xs"
                                        onClick={() => {
                                            setLogoFile(null);
                                            setLogoPreview(null);
                                        }}
                                    >
                                        ✕
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </Section>
            </div>

            {/* SUPPORT EMAIL */}
            <div className="lg:col-span-2">
                <Section title="Support Email" isEmail={true}>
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
            </div>

            {/* FOOTER */}
            <div className="flex justify-end gap-4 col-span-full border-t  p-3">
                <Button variant="outline" onClick={() => {
                    onClose(),
                        setLogoFile(null);
                    setLogoPreview(null);
                }}>
                    Cancel
                </Button>
                <Button
                    onClick={async () => {
                        let finalWC = { ...draftWC };
                        const token = localStorage.getItem("token");

                        // SAVE SECTION ENABLE FLAGS
                        finalWC.is_customer_details_enabled = sectionEnabled.customer;
                        finalWC.is_issue_info_enabled = sectionEnabled.issue;
                        finalWC.is_work_done_enabled = sectionEnabled.workDone;
                        finalWC.is_logistics_enabled = sectionEnabled.logistics;

                        // Upload logo if selected
                        if (logoFile) {
                            const res = await uploadAttachment(token ?? "", logoFile);
                            const link = res.data?.[0]?.attachment;
                            if (link) {
                                finalWC.customer_logo = link;
                            }
                        }

                        await onSave(finalWC, draftRFC);
                        onClose();
                    }}
                >
                    Save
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
    isEmail,
}: {
    title: string;
    enabled?: boolean;
    onToggle?: (v: boolean) => void;
    children: React.ReactNode;
    disabled?: boolean;
    isEmail?: boolean;
}) {
    const isToggleable = typeof enabled === "boolean" && !!onToggle;

    return (
        <div className={`p-4 border-border ${isEmail ? 'border-b' : 'border-b border-border'}  border-b border-r last:border-b-0`}>
            <div className="flex items-center justify-between mb-3">
                <span
                    className={`text-md font-semibold ${disabled ? "text-muted-foreground" : ""
                        }`}
                >
                    {title}
                </span>

                {isToggleable && (
                    <Switch
                        checked={enabled}
                        disabled={disabled}
                        onCheckedChange={(v) => onToggle(!!v)}
                    />
                )}
            </div>

            {/* Body */}
            {(!isToggleable || enabled) && (
                // <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-1 gap-x-8 gap-y-4">
                    {children}
                </div>
            )}
        </div>
    );
}




function SwitchRow({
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
        <label className="flex items-center justify-between gap-6">
            <span className={disabled ? "text-muted-foreground text-xs" : "text-xs"}>
                {label}
            </span>
            <Switch
                checked={checked}
                disabled={disabled}
                onCheckedChange={(v) => onChange?.(!!v)}
                className="scale-80"   // 👈 SMALLER CONTENT CHECKBOX

            />

        </label>
    );
}
