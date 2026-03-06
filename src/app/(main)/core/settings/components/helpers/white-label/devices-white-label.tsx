"use client";

import { useEffect, useState } from "react";
import { Upload } from "lucide-react";
import SettingsCard from "./settings-card";
import LogoUploader from "./logo-uploader";
import { DeviceWhiteLabeling, WhiteLabelType } from "../../../types/white-label";
import { Button } from "@/components/ui/button";
interface DeviceWhiteLabel {
    deviceFiles: any;
    imagesSaving?: boolean;
    onSave: (type: WhiteLabelType, Object: DeviceWhiteLabeling) => void;
}

export default function DeviceWhiteLabel({
    deviceFiles,
    imagesSaving = false,
    onSave
}: DeviceWhiteLabel) {
    const initialDeviceWhiteLabeling = {
        phone_bg: { url: '', file: null },
        phone_splash: { url: '', file: null },
        tab_bg: { url: '', file: null },
        tab_splash: { url: '', file: null }
    };
    const [deviceWhiteLabeling, setDeviceWhiteLabeling] = useState<DeviceWhiteLabeling>(initialDeviceWhiteLabeling);
    const [hasChanges, setHasChanges] = useState(false);

    useEffect(() => {
        setDeviceWhiteLabeling(initialDeviceWhiteLabeling);
    }, [deviceFiles]);

    useEffect(() => {
        const imagesChanged =
            deviceWhiteLabeling.phone_bg.file ||
            deviceWhiteLabeling.phone_splash.file ||
            deviceWhiteLabeling.tab_bg.file ||
            deviceWhiteLabeling.tab_splash.file;

        setHasChanges(!!imagesChanged);
    }, [deviceWhiteLabeling]);

    return (
        <>
            {/* Phone Asset */}
            <SettingsCard
                title="Phone Assets"
                description="Upload splash screen and background images."
            >
                <div className="grid gap-6">
                    <LogoUploader
                        label="Splash Screen"
                        sublabel=""
                        originalValue={deviceFiles.phone_splash}
                        value={deviceWhiteLabeling.phone_splash.url}
                        onChange={(data) =>
                            setDeviceWhiteLabeling(prev => ({
                                ...prev,
                                phone_splash: data
                            }))
                        }
                        requiredWidth={1179}
                        requiredHeight={2556}
                        previewType="trackHelpSplash"
                        deviceType="phone"
                    />

                    <LogoUploader
                        label="Background"
                        sublabel=""
                        originalValue={deviceFiles.phone_bg}
                        value={deviceWhiteLabeling.phone_bg.url}
                        onChange={(data) =>
                            setDeviceWhiteLabeling(prev => ({
                                ...prev,
                                phone_bg: data
                            }))
                        }
                        requiredWidth={1179}
                        requiredHeight={2556}
                        previewType="trackHelpBackground"
                        deviceType="phone"
                    />
                </div>
            </SettingsCard>

            {/* Tablet Asset */}
            <SettingsCard
                title="Tablet Assets"
                description="Upload splash screen and background images."
            >
                <div className="grid gap-6">
                    <LogoUploader
                        label="Splash Screen"
                        sublabel=""
                        originalValue={deviceFiles.tab_splash}
                        value={deviceWhiteLabeling.tab_splash.url}
                        onChange={(data) =>
                            setDeviceWhiteLabeling(prev => ({
                                ...prev,
                                tab_splash: data
                            }))
                        }
                        requiredWidth={2360}
                        requiredHeight={1640}
                        previewType="trackHelpTabletSplash"
                    />

                    <LogoUploader
                        label="Background"
                        sublabel=""
                        originalValue={deviceFiles.tab_bg}
                        value={deviceWhiteLabeling.tab_bg.url}
                        onChange={(data) =>
                            setDeviceWhiteLabeling(prev => ({
                                ...prev,
                                tab_bg: data
                            }))
                        }
                        requiredWidth={2360}
                        requiredHeight={1640}
                        previewType="trackHelpTabletBackground"
                    />
                </div>
            </SettingsCard>

            <div className="text-right">
                <Button className="cursor-pointer" disabled={imagesSaving || !hasChanges} onClick={() => {setHasChanges(false);onSave('trackHelp', deviceWhiteLabeling)}}>
                    <Upload className="w-4 h-4" /> {imagesSaving ? 'Saving...' : 'Save'}
                </Button>
            </div>
        </>
    );
};