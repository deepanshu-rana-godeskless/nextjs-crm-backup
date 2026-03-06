"use client";

import { ServerConfigHeader } from '../server-config/server-config-header';
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from '@/components/ui/button';
import { AlertTriangle, Loader2, Save, RotateCcw } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";
import { AutoAssignmentParameters } from '../../types/server-config';
import { AutoAssignmentSection } from '../server-config/auto-assignment-section';

export default function ServerConfigurationView() {
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  // Auto Assignment
  const [autoAssignmentEnabled, setAutoAssignmentEnabled] = React.useState(true);
  const [autoAssignmentParameters, setAutoAssignmentParameters] = React.useState<AutoAssignmentParameters>({
    radius1: 0,
    radius2: 0,
    radius3: 0,
    radius4: 0,
    radius5: 0,
    based_on_base_location: false,
    based_on_both_location: false
  });

  const handleAutoAssignmentEnabledChange = (enabled: boolean) => {
    setAutoAssignmentEnabled(enabled);
  };

  const handleAutoAssignmentParameterChange = (autoAssignmentParameters: keyof AutoAssignmentParameters, value: boolean) => {
    setAutoAssignmentParameters((prev) => ({ ...prev, [autoAssignmentParameters]: value }));
  };

  const handleReset = () => {
    // if (!defaultConfigData) return;

    // // Reset to default config from server
    // const commConfig = defaultConfigData.preferred_communication;
    // setPreferredEnabled(commConfig.preferred_communication_channel);
    // setChannels({
    //   whatsapp: commConfig.channels.whatsapp,
    //   sms: commConfig.channels.sms,
    //   email: commConfig.channels.email,
    // });

    // const notiConfig = defaultConfigData.Notification_config;
    // setNotificationMode(getNotificationMode(notiConfig));
    // setPartialConfig(notiConfig.partial);

    // toast.info("Settings reset to default configuration");
  };

  const handleSave = async () => {
    // if (!token) {
    //   toast.error("No access token found");
    //   return;
    // }

    // const payload = buildPayload();
    // if (!payload) {
    //   toast.error("Unable to build configuration payload");
    //   return;
    // }

    // try {
    //   setSaving(true);
    //   const toastId = toast.loading("Saving notification settings...");

    //   const response = await updateNotificationConfig(token, payload);

    //   if (!response.status) {
    //     toast.dismiss(toastId);
    //     toast.error("Failed to save notification settings");
    //     return;
    //   }

    //   toast.dismiss(toastId);
    //   toast.success("Notification settings saved successfully");

    //   // Update original config to reflect saved state
    //   setOriginalConfigData(JSON.parse(JSON.stringify(payload)));
    //   setConfigData(payload);
    // } catch (error) {
    //   console.error("Error saving notification config:", error);
    //   toast.error("Failed to save notification settings");
    // } finally {
    //   setSaving(false);
    // }
  };

  // const hasChanges = React.useMemo(() => {
  //   if (!originalConfigData) return false;

  //   const currentPayload = buildPayload();
  //   if (!currentPayload) return false;

  //   return JSON.stringify(currentPayload) !== JSON.stringify(originalConfigData);
  // }, [originalConfigData, buildPayload]);

  return (
    <div className="space-y-6 p-1">
      {/* Header */}
      <ServerConfigHeader />

      {/* Info Alert */}
      <Alert className="border-blue-200 bg-blue-50 dark:bg-blue-950/30 dark:border-blue-800">
        <AlertTriangle className="h-4 w-4 text-blue-600 dark:text-blue-400" />
        <AlertDescription className="text-blue-700 dark:text-blue-300 text-sm">
          <strong>Info Alert!</strong> Please work with an expert before you modify configuration!
        </AlertDescription>
      </Alert>

      {/* Main Content */}
      <div className="space-y-0">
        {/* Preferred Communication */}

        <AutoAssignmentSection
          enabled={autoAssignmentEnabled}
          autoAssignmentParameters={autoAssignmentParameters}
          onEnabledChange={handleAutoAssignmentEnabledChange}
          onAutoAssignmentParameterChange={handleAutoAssignmentParameterChange}
        />
        {/* showPreferredWarning={isPreferredInvalid} */}

        {/* Notification Configuration */}
        {/* <NotificationConfigSection
          mode={notificationMode}
          partialConfig={partialConfig}
          onModeChange={handleModeChange}
          onPartialChange={handlePartialChange}
          searchQuery={searchQuery}
        /> */}
      </div>

      {/* Footer Actions */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={handleReset}
          disabled={saving || loading}
          className="gap-2 cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          Reset to default settings
        </Button>
        <Button
          onClick={handleSave}
          disabled={saving}
          className="gap-2 cursor-pointer"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Save Changes
        </Button>
      </div>
    </div>
  );
}