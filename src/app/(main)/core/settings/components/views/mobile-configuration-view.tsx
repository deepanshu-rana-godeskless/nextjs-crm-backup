"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

import {
  getCsrPreview,
  getMobileConfig,
  updateMobileConfig,
} from "../../services/index";

import TrackingLocationMaps from "../helpers/mobile-config/tracking-location-maps";
import AddOns from "../helpers/mobile-config/add-ons";
import TeamMember from "../helpers/mobile-config/team-member";
import ContextualMenu from "../helpers/mobile-config/contextual-menu";

import { authUtils } from "@/lib/auth-utils";
import PostJobAction from "../helpers/mobile-config/post-job-action";
import { toastSuccess } from "@/components/ui/sonner";
import { Smartphone } from "lucide-react";

export default function MobileConfigPage() {
  const [config, setConfig] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [pdfPreview, setPdfPreview] = useState("");
  const token = authUtils.getToken();
  const [actionType, setActionType] = useState<"save" | "default" | null>(null);

  useEffect(() => {
    getMobileConfig(token ?? "").then((res) => {
      setConfig(res.data[0]);
    });
    getCsrPreview(token ?? "").then((res) => {
      setPdfPreview(res.data?.[0].configurable_form);
    });
  }, []);

  if (!config) return null;

  const mobileConfig = config.config_mobile_param;

  const handleSave = async () => {
    setActionType("save");
    await saveConfig();
    setActionType(null);
  };

  const handleDefault = async () => {
    setActionType("default");
    await saveDefaultConfig();
    setActionType(null);
  };

  const saveDefaultConfig = async () => {
    setSaving(true);
    try {
      // 🔥 call default reset API or logic
      await updateMobileConfig(token ?? "", config.default_mobile_config_param);
      toastSuccess("Default configuration successfully saved");
    } finally {
      setSaving(false);
    }
  };


  const saveConfig = async () => {
    setSaving(true);
    try {
      await updateMobileConfig(token ?? "", config.config_mobile_param);
      toastSuccess("Configuration successfully saved");
    } finally {
      setSaving(false);
    }
  };


  return (
    <div className="space y-8">
      <div className="px-1 sm:px-3 py-1 sm:py-2 flex-shrink-0 mb-4">
        <div className="flex items-center gap-2 mb-1">
          <Smartphone className="w-5 h-5 text-primary flex-shrink-0" />
          <h2 className="text-lg sm:text-xl font-semibold truncate">Mobile Configuration</h2>
        </div>
        <p className="text-sm text-muted-foreground mt-1 truncate">
          Configure mobile application settings and preferences
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 auto-rows-fr">
        {/* Add-ons */}
        <div className="h-full [&>div]:h-full pb-4">
          <TrackingLocationMaps
            value={mobileConfig.location_tracking}
            onChange={(v) =>
              setConfig({
                ...config,
                config_mobile_param: {
                  ...mobileConfig,
                  location_tracking: v,
                },
              })
            }
          />
        </div>
        {/* Contextual Menu */}
        <div className="h-full [&>div]:h-full pb-4">
          <ContextualMenu
            contextualMenu={mobileConfig.contextual_menu}
            addNoteEnabled={mobileConfig.add_note_enabled}
            onContextualChange={(v) =>
              setConfig({
                ...config,
                config_mobile_param: {
                  ...mobileConfig,
                  contextual_menu: {
                    ...mobileConfig.contextual_menu,
                    ...v,
                  },
                },
              })
            }
            onAddNoteChange={(v) =>
              setConfig({
                ...config,
                config_mobile_param: {
                  ...mobileConfig,
                  add_note_enabled: v,
                },
              })
            }
          />
        </div>

        {/* Post Job Action */}
        <div className="h-full [&>div]:h-full pb-4">
          <PostJobAction
            onChange={(job_resolve) =>
              setConfig((prev: any) => ({
                ...prev,
                config_mobile_param: {
                  ...prev.config_mobile_param,
                  contextual_menu: {
                    ...prev.config_mobile_param.contextual_menu,
                    job_resolve,
                  },
                },
              }))
            }
            noteAsSignature={mobileConfig.contextual_menu.is_signature}
            pdfPreview={pdfPreview}
            onNoteAsSignatureChange={(v) =>
              setConfig((prev: any) => ({
                ...prev,
                config_mobile_param: {
                  ...prev.config_mobile_param,
                  contextual_menu: {
                    ...prev.config_mobile_param.contextual_menu,
                    is_signature: v,
                  },
                },
              }))
            }
            job_resolve={mobileConfig.contextual_menu.job_resolve}
            onLocalChange={(job_resolve) =>
              setConfig((prev: any) => ({
                ...prev,
                config_mobile_param: {
                  ...prev.config_mobile_param,
                  contextual_menu: {
                    ...prev.config_mobile_param.contextual_menu,
                    job_resolve,
                  },
                },
              }))
            }
            onSaveJobResolve={async (jobResolve) => {
              setConfig((prev: any) => ({
                ...prev,
                config_mobile_param: {
                  ...prev.config_mobile_param,
                  contextual_menu: {
                    ...prev.config_mobile_param.contextual_menu,
                    job_resolve: jobResolve,
                  },
                },
              }));
            }}
          />
        </div>
        <div className="h-full [&>div]:h-full pb-4">
          <TeamMember
            value={mobileConfig.team_member_enabled}
            onChange={(v) =>
              setConfig({
                ...config,
                config_mobile_param: {
                  ...mobileConfig,
                  team_member_enabled: v,
                },
              })
            }
          />
        </div>
        <div className="h-full [&>div]:h-full pb-4">
          <AddOns
            isCalendarEnabled={mobileConfig.is_calender_sync_enabled}
            calendarSync={mobileConfig.calender_sync}
            userLicense={mobileConfig.user_license_agreement}
            onCalendarEnableChange={(v) =>
              setConfig({
                ...config,
                config_mobile_param: {
                  ...mobileConfig,
                  is_calender_sync_enabled: v,
                },
              })
            }
            onCalendarSyncChange={(v) =>
              setConfig({
                ...config,
                config_mobile_param: {
                  ...mobileConfig,
                  calender_sync: v,
                },
              })
            }
            onLicenseChange={(v) =>
              setConfig({
                ...config,
                config_mobile_param: {
                  ...mobileConfig,
                  user_license_agreement: v,
                },
              })
            }
          />
        </div>
      </div>

      {/* SAVE BUTTON */}
      <div className="flex flex-1 mt-5 justify-center gap-6">
        <Button
          size="lg"
          variant="outline"
          disabled={saving}
          onClick={handleDefault}
        >
          {saving && actionType === "default"
            ? "Applying Defaults..."
            : "Default Settings"}
        </Button>

        <Button
          size="lg"
          variant="default"
          disabled={saving}
          onClick={handleSave}
        >
          {saving && actionType === "save" ? "Saving..." : "Save"}
        </Button>
      </div>


    </div>
  );

}
