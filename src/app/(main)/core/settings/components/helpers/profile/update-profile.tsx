"use client";

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Camera, Loader2, } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { setLanguageCodeToCookie, setTimezoneToCookie } from '../../../lib/profile-utils';
import * as z from "zod";
import { authUtils } from "@/lib/auth-utils";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyboardEvent, useEffect, useRef, useState } from 'react';
import { getLanguageList, getTimezones, getUserProfileInfo, patchUserProfile } from '../../../services';
import { timezone } from '../../../types/profile';
import { Label } from "@/components/ui/label";
import { ComboBox, type ComboBoxOption } from "@/components/ui/combobox";
import { toastError, toastSuccess } from "@/components/ui/sonner";
import { formatToIST } from '@/lib/utils';
import { getPreferenceCookie, setObjectDataToCookie } from '@/lib/preference-cookies';
import { PreviewProfileDialog } from './preview-profile-dialog';
import { toast } from 'sonner';
import { ConfirmRemoveProfileDialog } from './confirm-remove-profile-dialog';
type ProfileFormValues = z.infer<typeof profileSchema>

interface PersonalInfo {
    first_name: string;
    last_name: string;
    full_name: string;
    phone_number: string;
    email: string;
    is_superuser: Boolean;
    role: string;
    agent_role: string;
    date_joined: string;
    profile_picture: string;
}

interface ClientInfo {
    business_email: string;
    crm_type: string;
    company: string;
    product_name: string;
    created_on: string;
    paid_until: string;
    support_number: string;
}

export const profileSchema = z.object({
    first_name: z.string().trim().min(1, "First name is required").min(2, "First name must be at least 2 characters"),
    last_name: z.string().trim().min(2, "Last name must be at least 2 characters").or(z.literal("")).optional(),
    phone_number: z.string().trim()
        .regex(/^[0-9]{5,15}$/, "Work number must be 5 to 15 digits")
        .or(z.literal("")).optional(),
    timezone_name: z.string().min(1, "Timezone is required"),
    language: z.string().min(1, "Language is required"),
    profile_id: z.number().or(z.literal("")).optional()
})

export function UpdateProfile() {
    const token = authUtils.getToken() || '';
    const [bannerImg, setBannerImg] = useState<any>(null);
    const personalInfoCookieData: any = getPreferenceCookie('personal_info') ? JSON.parse(getPreferenceCookie('personal_info') ?? '') : null;
    const [personalInfo, setPersonalInfo] = useState<PersonalInfo | null>(null);
    const [clientInfo, setClientInfo] = useState<ClientInfo | null>(null);
    const [timezoneList, setTimezones] = useState<any>([]);
    const [languageList, setLanguages] = useState<any>([]);
    const [loadingDropdownData, setLoadingDropdownData] = useState(true);
    const [saving, setSaving] = useState(false);
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2 MB
    const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
    const [previewOpen, setPreviewOpen] = useState(false);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [openRemoveConfirm, setOpenRemoveConfirm] = useState(false);
    const [removing, setRemoving] = useState(false);

    const form = useForm<ProfileFormValues>({
        resolver: zodResolver(profileSchema),
        mode: "onChange",
        defaultValues: {
            first_name: '',
            last_name: '',
            phone_number: '',
            timezone_name: '',
            language: ''
        },
    })

    useEffect(() => {
        async function fetchDropdownList() {
            try {
                const [userInfoResp, tzResp, langResp] = await Promise.all([
                    getUserProfileInfo(token ?? ""),
                    getTimezones(token ?? ""),
                    getLanguageList(token ?? "")
                ]);
                if (userInfoResp.status && userInfoResp.data) {
                    const result = userInfoResp.data[0];
                    let personal = result.personal_info;
                    personal = {
                        ...personal,
                        timezone_name: result.timezone_name,
                        language: result.language_code
                    };
                    setPersonalInfo(personal);
                    setClientInfo(result.client_info);
                    resetFormFields(personal);
                }
                if (tzResp.status && tzResp.data) {
                    setTimezones(tzResp.data);
                }
                if (langResp.status && langResp.data) {
                    setLanguages(langResp.data);
                }
                setLoadingDropdownData(false);
            } catch (e) {
                console.error(e);
                setLoadingDropdownData(false);
            }
        }

        fetchDropdownList();
        const stored = sessionStorage.getItem('whitelabel');
        if (stored) {
            const whileLabelData = JSON.parse(stored);
            if (whileLabelData.admin_white_label) {
                const bgImg = whileLabelData.admin_files.find((o: any) => o.type === 'login_main_image').link;
                setBannerImg(bgImg);
            } else {
                setBannerImg('');
            }
        }
    }, [token]);

    const {
        register,
        setValue,
        handleSubmit,
        formState: { errors, dirtyFields, isDirty },
    } = form;

    const resetFormFields = (personal: any) => {
        form.reset({
            first_name: personal.first_name,
            last_name: personal.last_name,
            phone_number: personal.phone_number,
            timezone_name: personal.timezone_name,
            language: personal.language,
            profile_id: personal.profile_id
        });
    }

    const onSubmit = async (data: ProfileFormValues) => {
        setSaving(true);
        try {
            // build patch payload only with changed fields
            const patchPayload: any = Object.fromEntries(
                (Object.keys(dirtyFields) as (keyof ProfileFormValues)[])
                    .map(key => [key, data[key]])
            ) as Partial<ProfileFormValues>;

            if (Object.keys(patchPayload).length === 0) return;
            if ("first_name" in patchPayload || "last_name" in patchPayload) {
                patchPayload.first_name = data.first_name;
                patchPayload.last_name = data.last_name;
            }
            if (patchPayload.timezone_name)
                patchPayload.timezone = timezoneList.find((o: any) => o.name === patchPayload.timezone_name).code;
            if (data.profile_id)
                patchPayload.profile_id = data.profile_id;
            const resp = await patchUserProfile(token ?? "", patchPayload);
            if (resp.status && resp.data) {
                const updatedPersonal: any = {
                    ...(personalInfo ?? {}),
                    first_name: data.first_name,
                    last_name: data.last_name,
                    full_name: `${data.first_name} ${data.last_name}`.trim(),
                    phone_number: data.phone_number,
                    timezone_name: data.timezone_name,
                    language: data.language
                };
                setPersonalInfo(updatedPersonal);
                resetFormFields(updatedPersonal);
                Object.assign(personalInfoCookieData, {
                    first_name: data.first_name,
                    last_name: data.last_name,
                    full_name: `${data.first_name} ${data.last_name}`.trim(),
                    phone_number: data.phone_number
                });
                setObjectDataToCookie('personal_info', personalInfoCookieData);
                setLanguageCodeToCookie(patchPayload.language);
                setTimezoneToCookie(patchPayload.timezone_name, patchPayload.timezone);
                toastSuccess("Profile updated successfully.");
            } else {
                toastError('Failed to update data');
            }
        } catch (error) {
            toastError('Failed to update data');
        } finally {
            setSaving(false);
        }
    }

    const languageListOptions: ComboBoxOption[] = languageList
        .filter((c: any) => c?.code && c?.name)
        .map((c: any) => ({
            value: c.code,
            label: `${c.name}`
        }));

    const timezoneListOptions: ComboBoxOption[] = timezoneList
        .filter((c: any) => c?.name)
        .map((c: any) => ({
            value: c.name,
            label: `${c.name}`
        }));

    const resetFileInput = () => {
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Type validation (NO GIF)
        if (!ALLOWED_TYPES.includes(file.type)) {
            toastError('Please select a valid image file.');
            resetFileInput();
            return;
        }

        // Size validation
        if (file.size > MAX_FILE_SIZE) {
            toastError('Image size must be less than 2 MB.');
            resetFileInput();
            return;
        }

        const url = URL.createObjectURL(file);
        setSelectedFile(file);
        setPreviewUrl(url);
        setPreviewOpen(true);
    };

    const resetUploadState = () => {
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
        setSelectedFile(null);
        resetFileInput();
    };

    const handleProfileUploadSuccess = (imageDetails: any) => {
        setPersonalInfo((prev: any) => ({
            ...(prev ?? {}),
            profile_picture: imageDetails.attachment,
            profile_id: imageDetails.id
        }));
        form.setValue("profile_id", imageDetails.id);
        Object.assign(personalInfoCookieData, {
            profile_picture: imageDetails.attachment,
            profile_pic_id: imageDetails.id
        });
        setObjectDataToCookie('personal_info', personalInfoCookieData);

        // Close modal & cleanup
        setPreviewOpen(false);
        resetUploadState();
    };

    const getInitials = (name?: string) => {
        if (!name) return "U";

        const words = name.trim().split(" ");
        if (words.length === 1) return words[0][0].toUpperCase();

        return (words[0][0] + words[words.length - 1][0]).toUpperCase();
    };

    const handleRemoveProfile = async () => {
        setOpenRemoveConfirm(false);
        const toastId = toast.loading('Removing profile picture...');
        setRemoving(true);
        try {
            const payload = {
                profile_id: ''
            }
            const updateResp = await patchUserProfile(token ?? "", payload);
            toast.dismiss(toastId);
            setRemoving(false);
            if (updateResp.status && updateResp.data) {
                setPersonalInfo((prev: any) => ({
                    ...(prev ?? {}),
                    profile_picture: '',
                    profile_id: ''
                }));
                form.setValue("profile_id", '');
                Object.assign(personalInfoCookieData, {
                    profile_picture: '',
                    profile_pic_id: null
                });
                setObjectDataToCookie('personal_info', personalInfoCookieData);
                toastSuccess("Profile picture removed successfully");
            } else {
                toastError('Failed to remove profile picture.');
            }
        } catch (error) {
            toast.dismiss(toastId);
            setRemoving(false);
            toastError('Failed to remove profile picture.');
        } finally {
            toast.dismiss(toastId);
            setRemoving(false);
        }
    }

    const restrictNameInput = (e: React.KeyboardEvent<HTMLInputElement>) => {
        const input = e.currentTarget;
        // allow navigation & editing keys
        if (
            e.ctrlKey || e.metaKey || // copy, paste, select all
            ["Backspace", "Delete", "ArrowLeft", "ArrowRight", "Tab"].includes(e.key)
        ) return;

        // allow letters, space, hyphen, apostrophe (international supported)
        if (!/[\p{L}\s'-]/u.test(e.key)) {
            e.preventDefault();
        }

        // prevent leading space
        if (e.key === " " && input.selectionStart === 0) {
            e.preventDefault();
        }

        // prevent double space
        if (
            e.key === " " &&
            input.selectionStart &&
            input.value[input.selectionStart - 1] === " "
        ) {
            e.preventDefault();
        }
    };

    const cleanNamePaste = (e: React.ClipboardEvent<HTMLInputElement>, setValue: any, fieldName: string) => {
        e.preventDefault();
        const pastedText = e.clipboardData.getData("text");

        const cleanText = pastedText.replace(/[^\p{L}\s'-]/gu, "") // remove invalid chars
            .replace(/\s{2,}/g, " ") // collapse multiple spaces
            .trim();                 // no leading/trailing space

        const input = e.currentTarget;
        const start = input.selectionStart ?? 0;
        const end = input.selectionEnd ?? 0;

        const newValue = input.value.slice(0, start) + cleanText + input.value.slice(end);
        // update RHF + validate immediately
        setValue(fieldName, newValue, {
            shouldValidate: true,
            shouldDirty: true
        });
    };

    const trimNameOnBlur = (e: React.FocusEvent<HTMLInputElement>) => {
        e.currentTarget.value = e.currentTarget.value.trim();
    };

    return (
        <CardContent>
            <div className="mx-auto max-w-4xl space-y-6 p-6">
                <p className="text-sm font-medium text-right mb-2">Support Number: {clientInfo?.support_number ? String(clientInfo.support_number).replace(/^(.{2})/, '$1 ') : ''}</p>
                {/* Profile Header */}
                <Card className="overflow-hidden">
                    <div className="relative h-36 bg-gradient-to-br from-neutral-200 to-neutral-400 bg-cover bg-center" style={{ backgroundImage: `url('${bannerImg}')` }}></div>

                    <CardContent className="relative flex items-center gap-4 pt-0">
                        <div className="-mt-10 relative group">
                            <Avatar className="h-20 w-20 border-4 border-background">
                                <AvatarImage className="object-cover object-center" src={personalInfo?.profile_picture || undefined} alt={personalInfo?.full_name} />
                                <AvatarFallback>{getInitials(personalInfo?.full_name)}</AvatarFallback>
                            </Avatar>

                            {/* Upload Profile Picture */}
                            <Button
                                size="icon"
                                variant="secondary"
                                className="absolute -bottom-1 -right-1 h-7 w-7 rounded-full shadow cursor-pointer"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <Camera className="h-4 w-4" />
                            </Button>
                            {/* Remove Profile Picture */}
                            {personalInfo?.profile_picture && (
                                <button
                                    onClick={() => setOpenRemoveConfirm(true)}
                                    className="absolute -top-0 right-0 h-5 w-5 rounded-full bg-black/70 text-white text-xs flex items-center justify-center hover:bg-black transition cursor-pointer opacity-0 group-hover:opacity-100"
                                >
                                    ✕
                                </button>
                            )}
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                className="hidden"
                                id="profile-upload"
                                onChange={handleFileChange}
                            />
                        </div>

                        <div>
                            <h2 className="text-lg font-semibold">{personalInfo?.full_name}</h2>
                            <p className="text-sm text-muted-foreground">
                                {personalInfo?.email}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* Basic Information */}
                <form onSubmit={handleSubmit(onSubmit)} className='flex flex-col gap-6'>
                    <Card>
                        <CardHeader>
                            <CardTitle>Basic Information</CardTitle>
                            <p className="text-sm text-muted-foreground">
                                This information will be displayed on your public profile
                            </p>
                        </CardHeader>

                        <CardContent className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">First Name <span className="text-red-500">*</span></label>
                                <Input maxLength={25} {...register("first_name")} onKeyDown={restrictNameInput} onPaste={(e) => cleanNamePaste(e, setValue, "first_name")} onBlur={trimNameOnBlur} />
                                {errors.first_name && (
                                    <p className="text-sm text-destructive">
                                        {errors.first_name.message}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Last Name</label>
                                <Input maxLength={25} {...register("last_name")} onKeyDown={restrictNameInput} onPaste={(e) => cleanNamePaste(e, setValue, "last_name")} onBlur={trimNameOnBlur} />
                                {errors.last_name && (
                                    <p className="text-sm text-destructive">
                                        {errors.last_name.message}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Email</label>
                                <div className="rounded-md border bg-muted px-3 py-2 text-sm">{personalInfo?.email}</div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Work Number</label>
                                <Input {...register("phone_number")} inputMode="numeric"
                                    onChange={(e) => {
                                        const value = e.target.value.replace(/\D/g, "")
                                        form.setValue("phone_number", value, {
                                            shouldValidate: true,
                                            shouldDirty: true
                                        });
                                    }}
                                />
                                {errors.phone_number && (
                                    <p className="text-sm text-destructive">
                                        {errors.phone_number.message}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">User Role</label>
                                <div className="rounded-md border bg-muted px-3 py-2 text-sm">{personalInfo?.is_superuser && (<span>Admin,</span>)} {personalInfo?.agent_role ? personalInfo?.agent_role : personalInfo?.role}</div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">User Account Created On</label>
                                <div className="rounded-md border bg-muted px-3 py-2 text-sm">{formatToIST(personalInfo?.date_joined ?? '')}</div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Product Name</label>
                                <div className="rounded-md border bg-muted px-3 py-2 text-sm">{clientInfo?.product_name}</div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">CRM Chosen</label>
                                <div className="rounded-md border bg-muted px-3 py-2 text-sm">{clientInfo?.crm_type}</div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Company Name</label>
                                <div className="rounded-md border bg-muted px-3 py-2 text-sm">{clientInfo?.company}</div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Company Account Created On</label>
                                <div className="rounded-md border bg-muted px-3 py-2 text-sm">{formatToIST(clientInfo?.created_on ?? '')}</div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Subscription valid till</label>
                                <div className="rounded-md border bg-muted px-3 py-2 text-sm">{formatToIST(clientInfo?.paid_until ?? '')}</div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Preferences */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Preferences</CardTitle>
                            <p className="text-sm text-muted-foreground">
                                Customize your experience with regional settings
                            </p>
                        </CardHeader>

                        <CardContent className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="language">Language <span className="text-red-500">*</span></Label>
                                {loadingDropdownData ? (
                                    <div className="h-10 bg-muted rounded-md flex items-center justify-center">
                                        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                                    </div>
                                ) : languageList.length === 0 ? (
                                    <div className="h-10 bg-muted rounded-md flex items-center justify-center text-xs text-muted-foreground">
                                        No data available
                                    </div>
                                ) : (
                                    <ComboBox
                                        options={languageListOptions}
                                        value={form.watch("language")}
                                        onChange={(value) => {
                                            form.setValue("language", value ?? '', {
                                                shouldDirty: true,
                                                shouldTouch: true,
                                                shouldValidate: true,
                                            })
                                        }}
                                        placeholder="Select language"
                                    />
                                )}
                                {errors.language && (
                                    <p className="text-sm text-destructive">
                                        {errors.language.message}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="timezone">Timezone <span className="text-red-500">*</span></Label>
                                {loadingDropdownData ? (
                                    <div className="h-10 bg-muted rounded-md flex items-center justify-center">
                                        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                                    </div>
                                ) : timezoneList.length === 0 ? (
                                    <div className="h-10 bg-muted rounded-md flex items-center justify-center text-xs text-muted-foreground">
                                        No data available
                                    </div>
                                ) : (
                                    <ComboBox
                                        options={timezoneListOptions}
                                        value={form.watch("timezone_name")}
                                        onChange={(value) => {
                                            form.setValue("timezone_name", value ?? '', {
                                                shouldDirty: true,
                                                shouldTouch: true,
                                                shouldValidate: true,
                                            })
                                        }}
                                        placeholder="Select timezone"
                                    />
                                )}
                                {errors.timezone_name && (
                                    <p className="text-sm text-destructive">
                                        {errors.timezone_name.message}
                                    </p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Actions */}
                    <div className="flex justify-end gap-3">
                        <Button className='cursor-pointer' variant="outline" disabled={!isDirty} onClick={() => resetFormFields(personalInfo)}>Cancel</Button>
                        <Button className='cursor-pointer' type="submit" disabled={!isDirty || !form.formState.isValid || saving} >{saving ? 'Saving...' : 'Save'}</Button>
                    </div>
                </form>
            </div>

            <PreviewProfileDialog
                token={token}
                open={previewOpen}
                previewUrl={previewUrl}
                selectedFile={selectedFile}
                onUploadSuccess={handleProfileUploadSuccess}
                onClose={() => {
                    setPreviewOpen(false)
                    resetUploadState()
                }}
            />

            <ConfirmRemoveProfileDialog
                open={openRemoveConfirm}
                onCancel={() => setOpenRemoveConfirm(false)}
                onConfirm={handleRemoveProfile}
                loading={removing}
            />
        </CardContent>
    );
}
