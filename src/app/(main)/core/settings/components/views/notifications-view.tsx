"use client";

import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { AlertTriangle, Loader2, Save, RotateCcw } from "lucide-react";

import { NotificationsHeader } from "../helpers/notifications/notifications-header";
import { PreferredChannelSection } from "../helpers/notifications/preferred-channel-section";
import { NotificationConfigSection } from "../helpers/notifications/notification-config-section";

import { getNotificationConfig, updateNotificationConfig } from "../../services";
import type {
    ConfigServerParam,
    NotificationMode,
    PartialNotifications,
    CommunicationChannels,
} from "../../types/notifications";
import { getNotificationMode } from "../../lib/notifications-utils";

export default function NotificationsView() {
    // STATE
    // ========================================================================

    const [loading, setLoading] = React.useState(true);
    const [saving, setSaving] = React.useState(false);
    const [searchQuery, setSearchQuery] = React.useState("");

    // Configuration state
    const [configData, setConfigData] = React.useState<ConfigServerParam | null>(null);
    const [originalConfigData, setOriginalConfigData] = React.useState<ConfigServerParam | null>(null);
    const [defaultConfigData, setDefaultConfigData] = React.useState<ConfigServerParam | null>(null);

    // Derived state for UI
    const [preferredEnabled, setPreferredEnabled] = React.useState(false);
    const [channels, setChannels] = React.useState<CommunicationChannels>({
        whatsapp: false,
        sms: false,
        email: false,
    });
    const [notificationMode, setNotificationMode] = React.useState<NotificationMode>("all");
    const [partialConfig, setPartialConfig] = React.useState<PartialNotifications>({
        create_ticket: false,
        schedule_visit: false,
        recurring_visit: false,
        share_link: false,
        web_schedule: false,
        auto_schedule: false,
        add_visit: false,
        visit_accept: false,
        visit_reject: false,
        reschedule_visit: false,
        reassign_visit: false,
        update_recurring: false,
        delete_recurring: false,
        call_request: false,
        start_travel: false,
        end_travel: false,
        start_work: false,
        end_work: false,
        ticket_feedback: false,
        ticket_close: false,
        update_loc: false,
        update_sub: false,
        update_desc: false,
    });

    const isPreferredInvalid = preferredEnabled && !channels.whatsapp && !channels.sms && !channels.email;

    // ========================================================================
    // TOKEN
    // ========================================================================

    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

    // ========================================================================
    // FETCH CONFIG
    // ========================================================================

    const fetchConfig = React.useCallback(async () => {
        if (!token) {
            toast.error("No access token found");
            return;
        }

        try {
            setLoading(true);
            const response = await getNotificationConfig(token);

            if (!response.status || !response.data?.[0]) {
                toast.error("Failed to fetch notification configuration");
                return;
            }

            const data = response.data[0];
            const serverConfig = data.config_server_param;
            const defaultConfig = data.default_server_config_param;

            // Store configs
            setConfigData(serverConfig);
            setOriginalConfigData(JSON.parse(JSON.stringify(serverConfig)));
            setDefaultConfigData(JSON.parse(JSON.stringify(defaultConfig)));

            // Populate UI state from server config
            const commConfig = serverConfig.preferred_communication;
            setPreferredEnabled(commConfig.preferred_communication_channel);
            setChannels({
                whatsapp: commConfig.channels.whatsapp,
                sms: commConfig.channels.sms,
                email: commConfig.channels.email,
            });

            const notiConfig = serverConfig.Notification_config;
            setNotificationMode(getNotificationMode(notiConfig));
            setPartialConfig(notiConfig.partial);
        } catch (error) {
            console.error("Error fetching notification config:", error);
            toast.error("Failed to fetch notification configuration");
        } finally {
            setLoading(false);
        }
    }, [token]);

    // Load on mount
    React.useEffect(() => {
        fetchConfig();
    }, [fetchConfig]);

    // ========================================================================
    // HANDLERS
    // ========================================================================

    const handlePreferredEnabledChange = (enabled: boolean) => {
        setPreferredEnabled(enabled);
    };

    const handleChannelChange = (channel: keyof CommunicationChannels, value: boolean) => {
        setChannels((prev) => ({ ...prev, [channel]: value }));
    };

    const handleModeChange = (mode: NotificationMode) => {
        setNotificationMode(mode);
        
        // If switching to 'all' or 'none', reset all partial notifications to false
        if (mode === 'all' || mode === 'none') {
            setPartialConfig({
                create_ticket: false,
                schedule_visit: false,
                recurring_visit: false,
                share_link: false,
                web_schedule: false,
                auto_schedule: false,
                add_visit: false,
                visit_accept: false,
                visit_reject: false,
                reschedule_visit: false,
                reassign_visit: false,
                update_recurring: false,
                delete_recurring: false,
                call_request: false,
                start_travel: false,
                end_travel: false,
                start_work: false,
                end_work: false,
                ticket_feedback: false,
                ticket_close: false,
                update_loc: false,
                update_sub: false,
                update_desc: false,
            });
        }
    };

    const handlePartialChange = (key: keyof PartialNotifications, value: boolean) => {
        setPartialConfig((prev) => ({ ...prev, [key]: value }));
    };

    // ========================================================================
    // BUILD PAYLOAD
    // ========================================================================

    const buildPayload = React.useCallback((): ConfigServerParam | null => {
        if (!configData) return null;

        return {
            ...configData,
            preferred_communication: {
                preferred_communication_channel: preferredEnabled,
                channels: {
                    whatsapp: channels.whatsapp,
                    sms: channels.sms,
                    email: channels.email,
                },
            },
            Notification_config: {
                all_notifications: notificationMode === "all",
                partial_notifications: notificationMode === "custom",
                partial: partialConfig,
            },
        };
    }, [configData, preferredEnabled, channels, notificationMode, partialConfig]);

    // ========================================================================
    // SAVE HANDLER
    // ========================================================================

    const handleSave = async () => {
        if (!token) {
            toast.error("No access token found");
            return;
        }

        const payload = buildPayload();
        if (!payload) {
            toast.error("Unable to build configuration payload");
            return;
        }

        try {
            setSaving(true);
            const toastId = toast.loading("Saving notification settings...");

            const response = await updateNotificationConfig(token, payload);

            if (!response.status) {
                toast.dismiss(toastId);
                toast.error("Failed to save notification settings");
                return;
            }

            toast.dismiss(toastId);
            toast.success("Notification settings saved successfully");

            // Update original config to reflect saved state
            setOriginalConfigData(JSON.parse(JSON.stringify(payload)));
            setConfigData(payload);
        } catch (error) {
            console.error("Error saving notification config:", error);
            toast.error("Failed to save notification settings");
        } finally {
            setSaving(false);
        }
    };

    // ========================================================================
    // RESET HANDLER - Reset to Default Server Config
    // ========================================================================

    const handleReset = () => {
        if (!defaultConfigData) return;

        // Reset to default config from server
        const commConfig = defaultConfigData.preferred_communication;
        setPreferredEnabled(commConfig.preferred_communication_channel);
        setChannels({
            whatsapp: commConfig.channels.whatsapp,
            sms: commConfig.channels.sms,
            email: commConfig.channels.email,
        });

        const notiConfig = defaultConfigData.Notification_config;
        setNotificationMode(getNotificationMode(notiConfig));
        setPartialConfig(notiConfig.partial);

        toast.info("Settings reset to default configuration");
    };

    // ========================================================================
    // CHECK FOR CHANGES
    // ========================================================================

    const hasChanges = React.useMemo(() => {
        if (!originalConfigData) return false;

        const currentPayload = buildPayload();
        if (!currentPayload) return false;

        return JSON.stringify(currentPayload) !== JSON.stringify(originalConfigData);
    }, [originalConfigData, buildPayload]);

    // ========================================================================
    // LOADING STATE
    // ========================================================================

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
                <div className="space-y-6">
                    <Skeleton className="h-80" />
                    <Skeleton className="h-[600px]" />
                </div>
            </div>
        );
    }

    // ========================================================================
    // RENDER
    // ========================================================================

    return (
        <div className="space-y-6 p-1">
            {/* Header */}
            <NotificationsHeader
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
            />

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

                <PreferredChannelSection
                    enabled={preferredEnabled}
                    channels={channels}
                    onEnabledChange={handlePreferredEnabledChange}
                    onChannelChange={handleChannelChange}
                    showPreferredWarning={isPreferredInvalid}
                />

                {/* Notification Configuration */}
                <NotificationConfigSection
                    mode={notificationMode}
                    partialConfig={partialConfig}
                    onModeChange={handleModeChange}
                    onPartialChange={handlePartialChange}
                    searchQuery={searchQuery}
                />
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
                    disabled={saving || !hasChanges || isPreferredInvalid}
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