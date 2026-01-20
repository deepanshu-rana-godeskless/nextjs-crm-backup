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

export default function MobileConfigPage() {
  const [config, setConfig] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [pdfPreview, setPdfPreview] = useState("")
  const token = authUtils.getToken();

  useEffect(() => {
    getMobileConfig(token ?? "").then((res) => {
      setConfig(res.data[0]);
    });
    getCsrPreview(token ?? "").then((res) => {
      setPdfPreview(res.data?.[0].configurable_form)
    })

  }, []);

  if (!config) return null;

  const mobileConfig = config.config_mobile_param;
  console.log("setConfigsetConfigsetConfigsetConfigsetConfigsetConfig", mobileConfig);

  /** 🔑 SINGLE SOURCE OF TRUTH SAVE */
  const saveConfig = async () => {
    setSaving(true);
    try {
      await updateMobileConfig(
        token ?? "",
        config.config_mobile_param // ✅ always latest
      );
    } finally {
      setSaving(false);
    }
  };

  const onSave = async () => {
    await updateMobileConfig(token ?? "", mobileConfig);
  };

  return (
    <div className="space-y-6">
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

      <ContextualMenu
        contextualMenu={{
          is_text_chat_enabled: mobileConfig.contextual_menu.is_text_chat_enabled,
          is_video_chat_enabled: mobileConfig.contextual_menu.is_video_chat_enabled,
          is_start_end_travel: mobileConfig.contextual_menu.is_start_end_travel,
          is_start_end_work: mobileConfig.contextual_menu.is_start_end_work,
          is_signature: mobileConfig.contextual_menu.is_signature,
        }}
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


      <PostJobAction
        onChange={(job_resolve) =>
          setConfig((prev: any) => ({
            ...prev,
            config_mobile_param: {
              ...prev.config_mobile_param,
              contextual_menu: {
                ...prev.config_mobile_param.contextual_menu,
                job_resolve: job_resolve, // ✅ single source of truth
              },
            },
          }))
        }
        noteAsSignature={mobileConfig.contextual_menu.is_signature}
        pdfPreview={pdfPreview}
        onNoteAsSignatureChange={(v: any) =>
          setConfig((prev: any) => ({
            ...prev,
            config_mobile_param: {
              ...prev.config_mobile_param,
              contextual_menu: {
                ...prev.config_mobile_param.contextual_menu,
                is_signature: v, // ✅ SAME KEY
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
                job_resolve: job_resolve,
              },
            },
          }))
        }
        // onSaveJobResolve={async (jobResolve) => {
        //   setConfig((prev: any) => {
        //     const nextConfig = {
        //       ...prev,
        //       config_mobile_param: {
        //         ...prev.config_mobile_param,
        //         contextual_menu: {
        //           ...prev.config_mobile_param.contextual_menu,
        //           job_resolve: jobResolve, // ✅ latest value
        //         },
        //       },
        //     };

        //     // 🔥 call API with the SAME object
        //     saveConfig();

        //     return nextConfig;
        //   });
        // }}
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

      <div className="flex justify-end">
        <Button
          size="lg"
          disabled={saving}
          onClick={() => saveConfig()}
        >
          Save
        </Button>
      </div>
    </div>
  );
}
