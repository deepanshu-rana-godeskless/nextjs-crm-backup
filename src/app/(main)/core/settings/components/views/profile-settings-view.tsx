"use client";

import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Camera, Loader2, User } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getClientInfo, getPersonalInfo } from '../../lib/profile-utils';
import * as z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { authUtils } from "@/lib/auth-utils";
import { useEffect, useState } from 'react';
import { getLanguageList, getTimezones, updateProfile } from '../../services';
import { timezone } from '../../types/profile';
import { Label } from "@/components/ui/label";
import { ComboBox, type ComboBoxOption } from "@/components/ui/combobox";
import { toastSuccess } from "@/components/ui/sonner";
import { ChangePasswordDialog } from '../helpers/profile/change-password';
type ProfileFormValues = z.infer<typeof profileSchema>

export const profileSchema = z.object({
  firstName: z.string().trim().min(2, "First name is required"),
  lastName: z.string().trim().min(2, "Last name is required"),
  phoneNumber: z.string().trim()
    .min(1, "Work number is required")
    .regex(/^[0-9]{5,50}$/, "Work number must be 5 to 50 digits"),
})

export default function ProfileSettingsView() {
  const personalInfo: any = getPersonalInfo();
  const clientInfo: any = getClientInfo();
  const token = authUtils.getToken() || '';
  const [timezoneList, setTimezones] = useState<any>([]);
  const [languageList, setLanguages] = useState<any>([]);
  const [loadingLanguage, setLoadingCountryCodes] = useState(true);
  const [selectedLangCode, setSelectedLangCode] = useState<string | null>(null);
  const [selectedTimezone, setSelectedTimezone] = useState<string | null>(null);
  const match = typeof document !== "undefined" ? document.cookie.match(/(?:^|; )language_code=([^;]*)/) : null;
  const languageCode = match ? decodeURIComponent(match[1]) : '';
  const [saving, setSaving] = useState(false);
  const [changePwdOpen, setChangePwdOpen] = useState(false);
  // setSelectedLangCode(languageCode);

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
        setLoadingCountryCodes(false);
      } catch (e) {
        console.error(e);
        setLoadingCountryCodes(false);
      }
    }

    fetchDropdownList();
  }, [token]);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: personalInfo.first_name,
      lastName: personalInfo.last_name,
      phoneNumber: personalInfo.phone_number,
    },
  })

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form;

  const onSubmit = async (data: ProfileFormValues) => {
    setSaving(true);
    try {
      const payload = {
        first_name: data.firstName,
        last_name: data.lastName,
        business_email: clientInfo.business_email,
        user_email: personalInfo.email,
        phone_number: personalInfo.phoneNumber
      }
      await updateProfile(token ?? "", payload);
      toastSuccess("Configuration successfully saved");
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
    .filter((c: any) => c?.code && c?.name)
    .map((c: any) => ({
      value: c.code,
      label: `${c.name}`
    }));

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
                  <AvatarImage src="/avatar.jpg" />
                  <AvatarFallback>SR</AvatarFallback>
                </Avatar>

                {/* Upload Profile Picture */}
                <Button
                  size="icon"
                  variant="secondary"
                  className="absolute -bottom-1 -right-1 h-7 w-7 rounded-full shadow"
                  onClick={() => document.getElementById("profile-upload")?.click()}
                >
                  <Camera className="h-4 w-4" />
                </Button>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  id="profile-upload"
                />
              </div>

              <div>
                <h2 className="text-lg font-semibold">Sam Rivera</h2>
                <p className="text-sm text-muted-foreground">
                  sam.rivera@email.com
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
                  <Input {...register("firstName")} />
                  {errors.firstName && (
                    <p className="text-sm text-destructive">
                      {errors.firstName.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Last Name</label>
                  <Input {...register("lastName")} />
                  {errors.lastName && (
                    <p className="text-sm text-destructive">
                      {errors.lastName.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Email</label>
                  <div className="rounded-md border bg-muted px-3 py-2 text-sm">{personalInfo.email}</div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Work Number</label>
                  <Input {...register("phoneNumber")} inputMode="numeric"
                    onChange={(e) => {
                      e.target.value = e.target.value.replace(/\D/g, "")
                    }}
                  />
                  {errors.phoneNumber && (
                    <p className="text-sm text-destructive">
                      {errors.phoneNumber.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">User Role</label>
                  <div className="rounded-md border bg-muted px-3 py-2 text-sm">{personalInfo.is_superuser && (<span>Admin,</span>)} {personalInfo.agent_info && personalInfo.agent_info.role ? personalInfo.agent_info.role : personalInfo.role}</div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">User Account Created On</label>
                  <div className="rounded-md border bg-muted px-3 py-2 text-sm">{personalInfo.date_joined}</div>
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
                  <div className="rounded-md border bg-muted px-3 py-2 text-sm">{clientInfo.created_on}</div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Subscription valid till</label>
                  <div className="rounded-md border bg-muted px-3 py-2 text-sm">{clientInfo.paid_until}</div>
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
                  {loadingLanguage ? (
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
                      value={selectedLangCode}
                      onChange={setSelectedLangCode}
                      placeholder="Select language"
                    />
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="timezone">Timezone</Label>
                  {loadingLanguage ? (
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
                      value={selectedTimezone}
                      onChange={setSelectedTimezone}
                      placeholder="Select timezone"
                    />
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
    </Card>
  );
}