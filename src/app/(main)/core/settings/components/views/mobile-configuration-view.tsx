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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function MobileConfigPage() {
  const [config, setConfig] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [pdfPreview, setPdfPreview] = useState("");
  const token = authUtils.getToken();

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

  const saveConfig = async () => {
    setSaving(true);
    try {
      await updateMobileConfig(token ?? "", config.config_mobile_param);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* =========================
        TOP: 3-COLUMN CARD ROW
       ========================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 auto-rows-fr">
        {/* Add-ons */}
        <div className="h-full [&>div]:h-full">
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
        <div className="h-full [&>div]:h-full">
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
        <div className="h-full [&>div]:h-full">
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


      </div>



      {/* =========================
        BELOW: OTHER CONFIGS
       ========================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">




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

      {/* SAVE BUTTON */}
      <div className="flex justify-end">
        <Button size="lg" disabled={saving} onClick={saveConfig}>
          Save
        </Button>
      </div>
    </div>
  );

}
