import { useEffect, useState } from "react";
import SettingsCard from "./settings-card";
import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";
import { SnapHelpWhiteLabeling, WhiteLabelType } from "../../../types/white-label";
import LogoUploader from "./logo-uploader";

interface SnapHelpWhiteLabelProps {
    snapHelpFiles: any;
    imagesSaving?: boolean;
    onSave: (type: WhiteLabelType, Object: SnapHelpWhiteLabeling) => void;
}

export default function SnapHelpWhiteLabel({
    snapHelpFiles,
    imagesSaving = false,
    onSave
}: SnapHelpWhiteLabelProps) {
    const initialSnapHelpWhiteLabeling = {
        logo: { url: '', file: null }
    }
    const [snapHelpWhiteLabeling, setSnapHelpWhiteLabeling] = useState<SnapHelpWhiteLabeling>(initialSnapHelpWhiteLabeling);
    const [hasChanges, setHasChanges] = useState(false);

    useEffect(() => {
        setSnapHelpWhiteLabeling(initialSnapHelpWhiteLabeling);
    }, [snapHelpFiles]);

    useEffect(() => {
        const imagesChanged =
            snapHelpWhiteLabeling.logo.file

        setHasChanges(!!imagesChanged);
    }, [snapHelpWhiteLabeling]);

    return (
        <>
            {/* SnapHelp */}
            <SettingsCard
                title="SnapHelp"
                description="Upload your brand assets. They'll replace default branding across the platform."
            >
                <div className="grid gap-6">
                    <LogoUploader
                        label="Logo"
                        sublabel="Used in the header and emails"
                        originalValue={snapHelpFiles.link}
                        value={snapHelpWhiteLabeling.logo.url}
                        onChange={(data) =>
                            setSnapHelpWhiteLabeling(prev => ({
                                ...prev,
                                logo: data
                            }))
                        }
                        requiredWidth={50}
                        requiredHeight={50}
                        previewType="snapHelp"
                    />
                </div>
            </SettingsCard>

            <div className="text-right">
                <Button className="cursor-pointer" disabled={imagesSaving || !hasChanges} onClick={() => {setHasChanges(false);onSave('snapHelp', snapHelpWhiteLabeling)}}>
                    <Upload className="w-4 h-4" /> {imagesSaving ? 'Saving...' : 'Save'}
                </Button>
            </div>
        </>
    );
};