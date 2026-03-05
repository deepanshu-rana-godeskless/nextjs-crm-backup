import { useEffect, useState } from "react";
import SettingsCard from "./settings-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";
import { AdminWhiteLabeling, WhiteLabelType } from "../../../types/white-label";
import LogoUploader from "./logo-uploader";
import { AdminSkeleton } from "./adminSkeleton";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Info } from "lucide-react"

interface AdminWhiteLabelProps {
    companyNameDetails: string;
    adminFiles: any;
    loading: Boolean;
    imagesSaving?: boolean;
    onSave: (type: WhiteLabelType, Object: AdminWhiteLabeling, companyName: string) => void;
}

export default function AdminWhiteLabel({
    companyNameDetails,
    adminFiles,
    loading,
    imagesSaving = false,
    onSave
}: AdminWhiteLabelProps) {
    const initialAdminWhiteLabeling = {
        login_logo_image: { url: '', file: null },
        login_main_image: { url: '', file: null },
        admin_header_image: { url: '', file: null }
    }
    const [adminWhiteLabeling, setAdminWhiteLabeling] = useState<AdminWhiteLabeling>(initialAdminWhiteLabeling);
    const [companyName, setCompanyName] = useState("");
    const [companyError, setCompanyError] = useState<string | null>(null);
    const [originalCompanyName, setOriginalCompanyName] = useState("");
    const [hasChanges, setHasChanges] = useState(false);

    useEffect(() => {
        setCompanyName(companyNameDetails);
        setOriginalCompanyName(companyNameDetails);
    }, [companyNameDetails]);

    useEffect(() => {
        setAdminWhiteLabeling(initialAdminWhiteLabeling);
    }, [adminFiles]);

    useEffect(() => {
        const companyChanged = companyName !== originalCompanyName;

        const imagesChanged =
            adminWhiteLabeling.login_logo_image.file ||
            adminWhiteLabeling.login_main_image.file ||
            adminWhiteLabeling.admin_header_image.file;

        setHasChanges(companyChanged || !!imagesChanged);
    }, [companyName, adminWhiteLabeling, originalCompanyName]);

    const validateCompanyName = (name = companyName) => {
        if (!name?.trim()) {
            setCompanyError("Company name is required");
            return;
        }

        setCompanyError(null);
        return true;
    }

    const handleSave = () => {
        if (validateCompanyName()) {
            setHasChanges(false);
            onSave('admin', adminWhiteLabeling, companyName);
        }
    };

    return loading ? (
        <AdminSkeleton />
    ) : (
        <>
            {/* Company Identity */}
            <SettingsCard
                title="Company Identity"
                description="Basic information about your brand that appears across the platform."
            >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <label className="text-sm font-medium">Company Name <span className="text-red-500">*</span></label>

                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Info className="w-4 h-4 text-muted-foreground cursor-pointer" />
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p className="text-xs max-w-xs">
                                            Based on white labeling configuration company name will be displayed in SnapHelp Page, Checklist Form, Browser Tab.
                                        </p>
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                        </div>
                        <Input
                            value={companyName}
                            placeholder="Your company name"
                            type="text"
                            onChange={(e: any) => { setCompanyName(e.target.value); validateCompanyName(e.target.value) }}
                            maxLength={50}
                        />
                        {companyError && (
                            <p className="text-xs text-red-500">{companyError}</p>
                        )}
                    </div>
                </div>
            </SettingsCard>

            {/* Admin */}
            <SettingsCard
                title="Admin"
                description="Upload your brand assets. They'll replace default branding across the platform."
            >
                <div className="grid gap-6">
                    <LogoUploader
                        label="Login & Side Navbar"
                        sublabel="Used in the login and side navbar"
                        originalValue={adminFiles.login_logo_image}
                        value={adminWhiteLabeling.login_logo_image.url}
                        onChange={(data) =>
                            setAdminWhiteLabeling(prev => ({
                                ...prev,
                                login_logo_image: data
                            }))
                        }
                        requiredWidth={170}
                        requiredHeight={50}
                        previewType="composite"
                    />

                    <LogoUploader
                        label="Login Left Panel"
                        sublabel=""
                        originalValue={adminFiles.login_main_image}
                        value={adminWhiteLabeling.login_main_image.url}
                        onChange={(data) =>
                            setAdminWhiteLabeling(prev => ({
                                ...prev,
                                login_main_image: data
                            }))
                        }
                        requiredWidth={800}
                        requiredHeight={850}
                    />

                    <LogoUploader
                        label="Logo"
                        sublabel="This logo will be used in the Checklist Form, Analytics Center, and Browser Tab icon."
                        originalValue={adminFiles.admin_header_image}
                        value={adminWhiteLabeling.admin_header_image.url}
                        onChange={(data) =>
                            setAdminWhiteLabeling(prev => ({
                                ...prev,
                                admin_header_image: data
                            }))
                        }
                        requiredWidth={50}
                        requiredHeight={50}
                    />
                </div>
            </SettingsCard>

            <div className="text-right">
                <Button className="cursor-pointer" disabled={imagesSaving || !hasChanges} onClick={handleSave}>
                    <Upload className="w-4 h-4" /> {imagesSaving ? 'Saving...' : 'Save'}
                </Button>
            </div>
        </>
    )
};