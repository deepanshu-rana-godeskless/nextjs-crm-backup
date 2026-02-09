"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Camera, Loader2, User } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getClientInfo, getPersonalInfo, getTimezoneFromCookie, setLanguageCodeToCookie, setTimezoneToCookie } from '../../lib/profile-utils';
import * as z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { authUtils } from "@/lib/auth-utils";
import { useEffect, useRef, useState } from 'react';
import { getLanguageList, getTimezones, updateProfile } from '../../services';
import { timezone } from '../../types/profile';
import { Label } from "@/components/ui/label";
import { ComboBox, type ComboBoxOption } from "@/components/ui/combobox";
import { toastError, toastSuccess } from "@/components/ui/sonner";
import { ChangePasswordDialog } from '../helpers/profile/change-password';
import { formatToIST } from '@/lib/utils';
import { getPreferenceCookie, setObjectDataToCookie } from '@/lib/preference-cookies';
import { PreviewProfileDialog } from '../helpers/profile/preview-profile';
type ProfileFormValues = z.infer<typeof profileSchema>

export const profileSchema = z.object({
  first_name: z.string().trim().min(2, "First name is required"),
  last_name: z.string().trim().min(2, "Last name is required"),
  phone_number: z.string().trim()
    .min(1, "Work number is required")
    .regex(/^[0-9]{5,50}$/, "Work number must be 5 to 50 digits"),
  timezone_name: z.string().min(1, "Timezone is required"),
  language: z.string().min(1, "Language is required")
})

export default function ProfileSettingsView() {
  const personalInfo: any = getPersonalInfo();
  const clientInfo: any = getClientInfo();
  const token = authUtils.getToken() || '';
  const selectedTz = getTimezoneFromCookie();
  const languageCode = getPreferenceCookie('language_code');
  const [timezoneList, setTimezones] = useState<any>([]);
  const [languageList, setLanguages] = useState<any>([]);
  const [loadingDropdownData, setLoadingDropdownData] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changePwdOpen, setChangePwdOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2 MB
  const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      first_name: personalInfo.first_name,
      last_name: personalInfo.last_name,
      phone_number: personalInfo.phone_number,
      timezone_name: selectedTz.name,
      language: languageCode
    },
  })

  useEffect(() => {
    async function fetchDropdownList() {
      try {
        const [tzResp, langResp] = await Promise.all([
          getTimezones(token ?? ""),
          getLanguageList(token ?? "")
        ]);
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
  }, [token]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form;

  const onSubmit = async (data: ProfileFormValues) => {
    setSaving(true);
    try {
      const payload: any = {
        ...data,
        business_email: clientInfo.business_email,
        user_email: personalInfo.email
      }
      payload.timezone = timezoneList.find((o: any) => o.name === data.timezone_name).code;
      await updateProfile(token ?? "", payload);
      Object.assign(personalInfo, {
        first_name: data.first_name,
        last_name: data.last_name,
        full_name: `${data.first_name} ${data.last_name}`.trim(),
        phone_number: data.phone_number
      });
      console.log('personalInfo: ', personalInfo);
      setObjectDataToCookie('personal_info', personalInfo);
      setLanguageCodeToCookie(payload.language);
      setTimezoneToCookie(payload.timezone_name, payload.timezone);
      toastSuccess("Profile updated successfully.");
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

    // ❌ Type validation (NO GIF)
    if (!ALLOWED_TYPES.includes(file.type)) {
      toastError('Please select a valid image file.');
      resetFileInput();
      return;
    }

    // ❌ Size validation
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

  const handleProfileUploadSuccess = (imageUrl: string) => {
    personalInfo.profile_picture = imageUrl;
    console.log('personalInfo: ', personalInfo);
    setObjectDataToCookie('personal_info', personalInfo);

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

  return (
    <Card>
      <CardHeader>
        <div className='flex gap-2'>
          <div className='flex flex-col gap-2 flex-1'>
            <div className="flex items-center gap-2">
              <User className="w-5 h-5 text-primary" />
              <CardTitle>Profile Settings</CardTitle>
            </div>
            <CardDescription>
              Manage user profile and account settings
            </CardDescription>
          </div>
          <Button onClick={() => setChangePwdOpen(true)}>Change Password?</Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mx-auto max-w-4xl space-y-6 p-6">
          {/* Profile Header */}
          <Card className="overflow-hidden">
            <div className="relative h-36 bg-gradient-to-br from-neutral-200 to-neutral-400"></div>

            <CardContent className="relative flex items-center gap-4 pt-0">
              <div className="-mt-10 relative">
                <Avatar className="h-20 w-20 border-4 border-background">
                  <AvatarImage src={personalInfo.profile_picture} alt={personalInfo.full_name} />
                  <AvatarFallback>{getInitials(personalInfo.full_name)}</AvatarFallback>
                </Avatar>

                {/* Upload Profile Picture */}
                <Button
                  size="icon"
                  variant="secondary"
                  className="absolute -bottom-1 -right-1 h-7 w-7 rounded-full shadow"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Camera className="h-4 w-4" />
                </Button>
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
                <h2 className="text-lg font-semibold">{personalInfo.full_name}</h2>
                <p className="text-sm text-muted-foreground">
                  {personalInfo.email}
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
                  <label className="text-sm font-medium">First Name</label>
                  <Input {...register("first_name")} />
                  {errors.first_name && (
                    <p className="text-sm text-destructive">
                      {errors.first_name.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Last Name</label>
                  <Input {...register("last_name")} />
                  {errors.last_name && (
                    <p className="text-sm text-destructive">
                      {errors.last_name.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Email</label>
                  <div className="rounded-md border bg-muted px-3 py-2 text-sm">{personalInfo.email}</div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Work Number</label>
                  <Input {...register("phone_number")} inputMode="numeric"
                    onChange={(e) => {
                      e.target.value = e.target.value.replace(/\D/g, "")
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
                  <div className="rounded-md border bg-muted px-3 py-2 text-sm">{personalInfo.is_superuser && (<span>Admin,</span>)} {personalInfo.agent_info && personalInfo.agent_info.role ? personalInfo.agent_info.role : personalInfo.role}</div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">User Account Created On</label>
                  <div className="rounded-md border bg-muted px-3 py-2 text-sm">{formatToIST(personalInfo.date_joined)}</div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Product Name</label>
                  <div className="rounded-md border bg-muted px-3 py-2 text-sm">{clientInfo.product_name}</div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">CRM Chosen</label>
                  <div className="rounded-md border bg-muted px-3 py-2 text-sm">{clientInfo.crm_type}</div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Company Name</label>
                  <div className="rounded-md border bg-muted px-3 py-2 text-sm">{clientInfo.company}</div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Company Account Created On</label>
                  <div className="rounded-md border bg-muted px-3 py-2 text-sm">{formatToIST(clientInfo.created_on)}</div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Subscription valid till</label>
                  <div className="rounded-md border bg-muted px-3 py-2 text-sm">{formatToIST(clientInfo.paid_until)}</div>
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
                  <Label htmlFor="language">Language</Label>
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
                  <Label htmlFor="timezone">Timezone</Label>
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
              <Button variant="outline">Cancel</Button>
              <Button type="submit" disabled={saving} >{saving ? 'Saving...' : 'Save'}</Button>
            </div>
          </form>
        </div>
      </CardContent>

      <ChangePasswordDialog
        token={token}
        open={changePwdOpen}
        onClose={() => setChangePwdOpen(false)}
      />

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
    </Card>
  );
}