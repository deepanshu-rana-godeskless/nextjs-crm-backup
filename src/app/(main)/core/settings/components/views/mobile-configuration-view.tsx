"use client";

import * as React from "react";
import {
  Smartphone,
  AlertTriangle,
  Loader2,
  Save,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";

import {
  getCsrPreview,
  getMobileConfig,
  updateMobileConfig,
} from "../../services";

import TrackingLocationMaps from "../helpers/mobile-config/tracking-location-maps";
import ContextualMenu from "../helpers/mobile-config/contextual-menu";
import PostJobAction from "../helpers/mobile-config/post-job-action";
import TeamMember from "../helpers/mobile-config/team-member";
import AddOns from "../helpers/mobile-config/add-ons";

import { authUtils } from "@/lib/auth-utils";

/* -------------------------------------------------------------------------- */
/* Section Wrapper (same visual language as Notifications)                     */
/* -------------------------------------------------------------------------- */

function SettingsSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border bg-background p-4 space-y-4">
      <div className="space-y-1">
        <h3 className="text-sm font-semibold">{title}</h3>
        {description && (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </div>
      <Separator />
      {children}
    </div>
  );
}

export default function MobileConfigView() {
  const token = authUtils.getToken();

  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [defaultsaving, setDefaultSaving] = React.useState(false);

  const [configData, setConfigData] = React.useState<any>(null);
  const [originalConfigData, setOriginalConfigData] = React.useState<any>(null);
  const [defaultConfigData, setDefaultConfigData] = React.useState<any>(null);

  const [pdfPreview, setPdfPreview] = React.useState("");

  /* ------------------------------- Fetch Data ------------------------------ */

  React.useEffect(() => {
    const fetchConfig = async () => {
      try {
        setLoading(true);

        const res = await getMobileConfig(token ?? "");
        const data = res?.data?.[0];

        if (!data) throw new Error("No config");

        setConfigData(data.config_mobile_param);
        setOriginalConfigData(
          JSON.parse(JSON.stringify(data.config_mobile_param))
        );
        setDefaultConfigData(
          JSON.parse(JSON.stringify(data.default_mobile_config_param))
        );

        const csr = await getCsrPreview(token ?? "");
        setPdfPreview(csr?.data?.[0]?.configurable_form ?? "");
      } catch {
        toast.error("Failed to load mobile configuration");
      } finally {
        setLoading(false);
      }
    };

    fetchConfig();
  }, []);

  /* ----------------------------- Change Tracking ---------------------------- */

  const hasChanges = React.useMemo(() => {
    if (!configData || !originalConfigData) return false;
    return JSON.stringify(configData) !== JSON.stringify(originalConfigData);
  }, [configData, originalConfigData]);

  /* --------------------------------- Actions -------------------------------- */

  const handleSave = async () => {
    if (!hasChanges) return;

    try {
      setSaving(true);
      const t = toast.loading("Saving mobile configuration...");
      await updateMobileConfig(token ?? "", configData);
      toast.dismiss(t);
      toast.success("Mobile configuration saved");
      setOriginalConfigData(JSON.parse(JSON.stringify(configData)));
    } catch {
      toast.error("Failed to save configuration");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!defaultConfigData) return;

    try {
      setDefaultSaving(true);
      const t = toast.loading("Saving default mobile configuration...");
      await updateMobileConfig(token ?? "", defaultConfigData);
      toast.dismiss(t);
      toast.info("Reset to default configuration");
      setConfigData(JSON.parse(JSON.stringify(defaultConfigData)));
    } catch {
      toast.error("Failed to save configuration");
    } finally {
      setDefaultSaving(false);
    }
  };

  /* ------------------------------- Loading UI ------------------------------- */

  if (loading) {
    return (
      <div className="space-y-6 p-1">
        {/* Header Skeleton */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Skeleton className="h-6 w-6 rounded" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-72" />
            </div>
          </div>
          <Skeleton className="h-9 w-64" />
        </div>
        {/* Alert Skeleton */}
        <Skeleton className="h-12 w-full" />
        {/* Cards Skeleton */}
        <div className="space-y-1 space-x-1">
          <div className="grid grid-cols-[40%_60%] w-full gap-0">
            <div className="p-4">
              {/* 40% Column */}
              <Skeleton className="h-80 ml-8" />
            </div>
            <div className="p-4">
              {/* 60% Column */}
              <Skeleton className="h-80 mr-12" />
            </div>
          </div>
          <div className="grid grid-cols-[40%_60%] w-full gap-0">
            <div className="p-4">
              {/* 40% Column */}
              <Skeleton className="h-[600px] ml-8" />
            </div>
            <div className="p-4">
              {/* 60% Column */}
              <Skeleton className="h-[600px] mr-12" />
            </div>
          </div>

        </div>
      </div>
    );
  }

  if (!configData) return null;

  /* ---------------------------------- Render -------------------------------- */

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] p-1">
      {/* ===================== HEADER (MATCHES NotificationView) ===================== */}
      <div className="flex-1 space-y-6">
        <div className="flex items-center justify-between gap-4">
          {/* LEFT: Title + Description */}
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2">
              <Smartphone className="h-5 w-5 text-primary shrink-0" />
              <h2 className="text-lg font-semibold truncate">
                Mobile Configuration
              </h2>
            </div>
            <p className="text-sm text-muted-foreground truncate">
              Configure mobile application settings and preferences
            </p>
          </div>

          {/* RIGHT: Actions */}

        </div>
      </div>
      {/* Info Alert */}
      <Alert className="border-blue-200 bg-blue-50 dark:bg-blue-950/30 dark:border-blue-800 mt-4">
        <AlertTriangle className="h-4 w-4 text-blue-600 dark:text-blue-400" />
        <AlertDescription className="text-blue-700 dark:text-blue-300 text-sm">
          <strong>Info Alert!</strong> Changes here affect technician mobile app
          behavior.
        </AlertDescription>
      </Alert>

      {/* ========================== SETTINGS SECTIONS ========================== */}
      <div className="space-y-6 px-30">
        {/* <SettingsSection
          title="Location Tracking & Maps"
          description="Control map visibility, geofence usage, and distance units"
        > */}
        <TrackingLocationMaps
          value={configData.location_tracking}
          onChange={(v) =>
            setConfigData((prev: any) => ({
              ...prev,
              location_tracking: v,
            }))
          }
        />
        {/* </SettingsSection> */}

        {/* <div className="grid grid-cols-1 lg:grid-cols-2 gap-6"> */}
        {/* <SettingsSection
            title="Contextual Menu"
            description="Actions available to technicians during a job"
          > */}
        <ContextualMenu
          contextualMenu={configData.contextual_menu}
          addNoteEnabled={configData.add_note_enabled}
          onContextualChange={(v) =>
            setConfigData((prev: any) => ({
              ...prev,
              contextual_menu: { ...prev.contextual_menu, ...v },
            }))
          }
          onAddNoteChange={(v) =>
            setConfigData((prev: any) => ({
              ...prev,
              add_note_enabled: v,
            }))
          }
        />
        {/* </SettingsSection> */}

        {/* <SettingsSection
            title="Post Job Action"
            description="What happens when a job is completed"
          > */}
        <PostJobAction
          job_resolve={configData.contextual_menu.job_resolve}
          noteAsSignature={configData.contextual_menu.is_signature}
          pdfPreview={pdfPreview}
          onSaveJobResolve={async (job_resolve) =>
            setConfigData((prev: any) => {
              if (!prev?.contextual_menu) return prev;

              return {
                ...prev,
                contextual_menu: {
                  ...prev.contextual_menu,
                  job_resolve,
                },
              };
            })
          }



          onNoteAsSignatureChange={(v) =>
            setConfigData((prev: any) => ({
              ...prev,
              contextual_menu: {
                ...prev.contextual_menu,
                is_signature: v,
              },
            }))
          }
          onChange={(job_resolve) =>
            setConfigData((prev: any) => ({
              ...prev,
              contextual_menu: {
                ...prev.contextual_menu,
                job_resolve,
              },
            }))

          }

          onLocalChange={(job_resolve) =>
            setConfigData((prev: any) => {
              if (!prev?.contextual_menu) return prev;

              return {
                ...prev,
                contextual_menu: {
                  ...prev.contextual_menu,
                  job_resolve,
                },
              };
            })

          }
        />

        <AddOns
          isCalendarEnabled={configData.is_calender_sync_enabled}
          calendarSync={configData.calender_sync}
          userLicense={configData.user_license_agreement}
          onCalendarEnableChange={(v) =>
            setConfigData((prev: any) => ({
              ...prev,
              is_calender_sync_enabled: v,
            }))
          }
          onCalendarSyncChange={(v) =>
            setConfigData((prev: any) => ({
              ...prev,
              calender_sync: v,
            }))
          }
          onLicenseChange={(v) =>
            setConfigData((prev: any) => ({
              ...prev,
              user_license_agreement: v,
            }))
          }
        />



        <TeamMember
          value={configData.team_member_enabled}
          onChange={(v) =>
            setConfigData((prev: any) => ({
              ...prev,
              team_member_enabled: v,
            }))
          }
        />
        {/* </SettingsSection> */}
        {/* </div> */}

        {/* <div className="grid grid-cols-1 lg:grid-cols-2 gap-6"> */}
        {/* <SettingsSection
            title="Team Member View"
            description="Manager visibility into team activity"
          > */}

        {/* </SettingsSection> */}

        {/* <SettingsSection
            title="Add-ons"
            description="Calendar sync and legal agreements"
          > */}

        {/* </SettingsSection> */}

      </div>
      <div className="flex justify-end gap-3 pt-6 border-t">
        <Button
          variant="outline"
          onClick={handleReset}
          disabled={saving}
          className="gap-2"
        >
          {/* <RotateCcw className="h-4 w-4" />
          Default Settings */}

          {defaultsaving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RotateCcw className="h-4 w-4" />
          )}
          Default Settings
        </Button>

        <Button
          onClick={handleSave}
          disabled={saving || !hasChanges}
          className="gap-2"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Save Changes
        </Button>
      </div>
      {/* </div> */}
    </div>
  );
}
