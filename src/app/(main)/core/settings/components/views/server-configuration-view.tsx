"use client";

import { ServerConfigHeader } from '../server-config/server-config-header';
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from '@/components/ui/button';
import { AlertTriangle, Loader2, Save, RotateCcw } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";
import { generalConfig, serverConfig } from '../../types/server-config';
import { AutoAssignmentSection } from '../server-config/auto-assignment-section';
import { AutoScheduleSection } from '../server-config/auto-schedule-section';
import { IframeFieldAgentLocationSection } from '../server-config/iframe-field-agent-location-section';
import { BlockEmailNotificationsSection } from '../server-config/block-email-notifications';
import { CommAutoResponsesSection } from '../server-config/comm-auto-response-section';
import { DedicatedFieldAgentSection } from '../server-config/dedicated-field-agent-section';
import { SyncDataCrmSection } from '../server-config/sync-data-crm-section';
import { DefaultVisitDurationSection } from '../server-config/default-visit-duration-section';
import { YourCrmSection } from '../server-config/your-crm-section';
import { getServerConfig, updateServerConfig } from '../../services';
import isEqual from "lodash/isEqual";
import { Skeleton } from '@/components/ui/skeleton';

export default function ServerConfigurationView() {
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const [serverConfigData, setSeverConfigData] = React.useState<serverConfig | null>(null);
  const [originalServerConfigData, setOriginalServerConfigData] = React.useState<serverConfig | null>(null);
  const [generalConfigData, setGeneralConfigData] = React.useState<generalConfig | null>(null);
  const [originalGeneralConfigData, setOriginalGeneralConfigData] = React.useState<generalConfig | null>(null);
  const [crmChosen, setCrmChosen] = React.useState<string>('');
  const [isValidationError, setIsValidationError] = React.useState<boolean>(false);

  const resetRadiusFields = () => {
    const radiusFields = Object.fromEntries(
      Object.entries(originalServerConfigData?.auto_assignement ?? {}).filter(([key]) => key.startsWith("radius"))
    );

    setSeverConfigData((prev: any) => ({
      ...prev,
      auto_assignement: { ...prev.auto_assignement, ...radiusFields }
    }))
  };

  const updateSection = (section: keyof serverConfig, sectionKey: keyof any, value: any) => {
    console.log('value: ', sectionKey, value);
    setSeverConfigData((prev: any) => ({
      ...prev,
      [section]: { ...prev[section], [sectionKey]: value }
    }))

    if (section === 'auto_assignement' && sectionKey === 'based_on_base_location')
      resetRadiusFields();
  }

  const handleDefaultVisitDurationChange = (value: number) => {
    setGeneralConfigData({
      Default_Visit_Duration: {
        visit_time_interval: value
      }
    });
  };

  React.useEffect(() => {
    const fetchConfig = async () => {
      try {
        setLoading(true);
        const resp = await getServerConfig(token ?? "");
        if (resp.data && resp.status) {
          const result = resp.data[0];
          setCrmChosen(result.crm_choosen);
          setSeverConfigData(result.server_configuration.config_server_param);
          setOriginalServerConfigData(JSON.parse(JSON.stringify(result.server_configuration.config_server_param)));
          setGeneralConfigData(result.general_configuration.config_general_param);
          setOriginalGeneralConfigData(JSON.parse(JSON.stringify(result.general_configuration.config_general_param)));
        }
      } catch {
        toast.error("Failed to load server configuration");
      } finally {
        setLoading(false);
      }
    };

    fetchConfig();
  }, []);

  const handleReset = async () => {
    // Reset to default config from server
    try {
      const payload = {
        server_configuration: {
          default_server_config_param: true
        },
        general_configuration: {
          default_general_config_param: true
        }
      }
      const resp = await updateServerConfig(token ?? '', payload);
      if (resp.data && resp.status) {
        const result = resp.data[0];
        setSeverConfigData(result.server_configuration.default_server_config_param);
        setOriginalServerConfigData(JSON.parse(JSON.stringify(result.server_configuration.default_server_config_param)));
        setGeneralConfigData(result.general_configuration.default_general_config_param);
        setOriginalGeneralConfigData(JSON.parse(JSON.stringify(result.general_configuration.default_general_config_param)));
        toast.info("Settings reset to default configuration");
      } else {
        toast.error(resp.error.msg || "Failed to set default configuration");
      }
    } catch (error: any) {
      toast.error(error.error.msg || "Failed to set default configuration");
    }
  };

  const getServerConfigPatchPayload = (): Partial<serverConfig> => {
    if (!serverConfigData || !originalServerConfigData) return {}
    const payload: Partial<serverConfig> = {}

    for (const key of Object.keys(serverConfigData) as (keyof serverConfig)[]) {
      const newValue = serverConfigData[key]
      const oldValue = originalServerConfigData[key]
      if (!isEqual(newValue, oldValue)) {
        (payload as any)[key] = newValue
      }
    }

    return payload;
  }

  const getGeneralConfigPatchPayload = () => {
    if (!generalConfigData || !originalGeneralConfigData) return {}
    const payload = {};
    const newValue = generalConfigData['Default_Visit_Duration']
    const oldValue = originalGeneralConfigData['Default_Visit_Duration']
    if (!isEqual(newValue, oldValue)) {
      (payload as any)['Default_Visit_Duration'] = newValue
    }
    return payload;
  }

  const handleSave = async () => {
    const serverConfigPayload = getServerConfigPatchPayload();
    const generalConfigPayload = getGeneralConfigPatchPayload();
    const isServerConfig = Object.keys(serverConfigPayload).length;
    const isGeneralConfig = Object.keys(generalConfigPayload).length;
    if (!isServerConfig && !isGeneralConfig) {
      toast.warning("No changes detected. Please modify settings before updating.")
      return
    }
    let payload: any = {};
    if (isServerConfig)
      payload = {
        ...payload, server_configuration: {
          default_server_config_param: false,
          ...serverConfigPayload
        }
      }
    if (isGeneralConfig)
      payload = {
        ...payload, general_configuration: {
          default_general_config_param: false,
          ...generalConfigPayload
        }
      }
    try {
      setSaving(true);
      const toastId = toast.loading("Saving server settings...");
      const resp = await updateServerConfig(token ?? '', payload);
      toast.dismiss(toastId);
      if (resp.status && resp.data) {
        const result = resp.data[0];
        toast.success("Server settings saved successfully");
        // Update original config to reflect saved state
        isServerConfig && setOriginalServerConfigData(JSON.parse(JSON.stringify(result.server_configuration.config_server_param)));;
        isGeneralConfig && setOriginalGeneralConfigData(JSON.parse(JSON.stringify(result.general_configuration.config_general_param)));
      } else {
        toast.error("Failed to save server settings");
      }
    } catch (error) {
      console.error("Error saving server config:", error);
      toast.error("Failed to save server settings");
    } finally {
      setSaving(false);
    }
  };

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
      {serverConfigData && generalConfigData && (
        <div className="space-y-0">
          <YourCrmSection crmList={serverConfigData.crm_list ?? []} />

          <AutoAssignmentSection
            autoAssignmentParameters={serverConfigData.auto_assignement ?? {}}
            onAutoAssignmentParameterChange={updateSection}
            onValidationError={setIsValidationError}
          />

          <AutoScheduleSection
            autoScheduleParameters={serverConfigData.auto_schedule_from_iframe_button ?? {}}
            onAutoScheduleParameterChange={updateSection}
            onValidationError={setIsValidationError}
          />

          <IframeFieldAgentLocationSection
            iframeScheduleVisit={serverConfigData.iframe_schedule_visit_screen ?? {}}
            onIframeFieldAgentLocationChange={updateSection}
          />

          <BlockEmailNotificationsSection
            blockEmailNotifications={serverConfigData.Block_email_notif ?? {}}
            onBlockEmailNotificationsChange={updateSection}
          />

          <CommAutoResponsesSection
            commAutoResponse={serverConfigData.Com_auto_responses ?? {}}
            onCommAutoResponsesChange={updateSection}
          />

          <DedicatedFieldAgentSection
            dedicatedFieldAgent={serverConfigData.Dedicated_field_agent ?? {}}
            onDedicatedFieldAgentChange={updateSection}
          />

          {['Freshservice', 'Freshdesk'].includes(crmChosen) && <SyncDataCrmSection
            syncDataCrm={serverConfigData.sync_freshservice_frehsdesk ?? {}}
            onSyncDataCrmChange={updateSection}
          />}

          <DefaultVisitDurationSection
            defaultVisitDuration={generalConfigData.Default_Visit_Duration ?? {}}
            onDefaultVisitDurationChange={handleDefaultVisitDurationChange}
          />
        </div>
      )}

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
          disabled={saving || isValidationError}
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