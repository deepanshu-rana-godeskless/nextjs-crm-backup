import { useState } from "react";
import SettingsCard from "./settings-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Upload } from "lucide-react";
import { AdminWhiteLabeling } from "../../../types/white-label";
import LogoUploader from "./logo-uploader";

interface AdminWhiteLabelProps {
    companyName: string;
    adminFiles: any;
    imagesSaving?: boolean;
    onSave: (Object: AdminWhiteLabeling) => void;
}

export default function AdminWhiteLabel({
    companyName,
    adminFiles,
    imagesSaving = false,
    onSave
}: AdminWhiteLabelProps) {
    const [adminWhiteLabeling, setAdminWhiteLabeling] = useState<AdminWhiteLabeling>({
        login_logo_image: { url: '', file: null },
        login_main_image: { url: '', file: null },
        admin_header_image: { url: '', file: null }
    });

    return (
        <>
            {/* Company Identity */}
            <SettingsCard
                title="Company Identity"
                description="Basic information about your brand that appears across the platform."
            >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Company Name</label>
                        <Input
                            value={companyName}
                            placeholder="Your company name"
                            type="text"
                            readOnly
                        />
                        {/* onChange={(e: any) => setCompanyName(e.target.value)} */}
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
                        label="Login"
                        sublabel="Used in the header and emails"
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
                    />

                    <LogoUploader
                        label="Login Left Panel"
                        sublabel="Browser tab icon"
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
                        sublabel="Browser tab icon"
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
                <div className="text-right">
                    <Button className="cursor-pointer" disabled={imagesSaving} onClick={() => onSave(adminWhiteLabeling)}>
                        <Upload className="w-4 h-4" /> {imagesSaving ? 'Saving...' : 'Save'}
                    </Button>
                </div>
            </SettingsCard>
        </>
    );
};