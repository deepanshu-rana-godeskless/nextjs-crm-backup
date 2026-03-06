"use client"

import { Tabs, TabsContent } from "@/components/ui/tabs"
import TabsNav from "./tabs-nav"
import { useEffect, useState } from "react"
import PDFExport from "./pdf-export"
import { authUtils } from "@/lib/auth-utils"
import { getWhiteLabelData, saveWhiteLabelImages } from "../../../services"
import { WhiteLabelConfig, WhiteLabelResponse, WhiteLabelType } from "../../../types/white-label"
import { formatWhiteLabelData, setWhiteLabelDataToSessionStorage } from "../../../lib/white-label-utils"
import { toastError, toastSuccess } from "@/components/ui/sonner"
import AdminWhiteLabel from "./admin-white-label"
import DeviceWhiteLabel from "./devices-white-label"
import SnapHelpWhiteLabel from "./snapHelp-white-label"

export default function WhiteLabelLayout() {
    const token = authUtils.getToken() || '';
    const [activeTab, setActiveTab] = useState('admin');
    const [loading, setLoading] = useState(false);
    const [adminFiles, setAdminFiles] = useState<any>(Object);
    const [deviceFiles, setDeviceFiles] = useState<any>(Object);
    const [snapHelpFiles, setSnapHelpFiles] = useState<any>(Object);
    const [pdfFiles, setPdfFiles] = useState<any>(Object);
    const [companyNameDetails, setCompanyNameDetails] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [imagesSaving, setImagesSaving] = useState(false);
    const [whiteLabelConfig, setWhiteLabelConfig] = useState<WhiteLabelConfig>(Object);

    useEffect(() => {
        if (!token) return;
        getWhiteLabelAPIData();
    }, []);

    const getDefaultActiveTab = (config: any) => {
        if (config.admin_white_label) return "admin";
        if (config.snaphelpweb_white_labelling) return "snapHelp";
        if (config.white_labled_app) return "trackHelp";
        return "pdf";
    };

    const getWhiteLabelAPIData = async () => {
        setLoading(true);
        try {
            const payload = {
                platform: 'all'
            }
            const whiteLabelResp: WhiteLabelResponse = await getWhiteLabelData(token, payload);
            if (whiteLabelResp.status && whiteLabelResp.data) {
                const results = whiteLabelResp.data[0];
                setActiveTab(getDefaultActiveTab(results));
                setWhiteLabelConfig({
                    admin_white_label: results.admin_white_label,
                    snaphelpweb_white_labelling: results.snaphelpweb_white_labelling,
                    white_labled_app: results.white_labled_app
                });
                setAdminFiles(formatWhiteLabelData(results.admin_files));
                setDeviceFiles(formatWhiteLabelData(results.trackhelp_files));
                setSnapHelpFiles(formatWhiteLabelData(results.snaphelp_files));
                setPdfFiles(formatWhiteLabelData(results.pdf_files));
                setCompanyNameDetails(results.company_name);
            } else {
                setError(whiteLabelResp.error?.msg || "Failed to load white label data");
            }
        } catch (err: any) {
            setError(err?.error.msg || 'Failed to load white label data');
        } finally {
            setLoading(false);
        }
    };

    const saveAdminWhiteLabelling = async (type: WhiteLabelType, data: any, companyName = '') => {
        setImagesSaving(true);
        try {
            const formData: any = new FormData();
            if (companyName)
                formData.append("company_title_text", companyName);
            Object.entries(data).forEach(([id, value]: any) => {
                // If it's a file object
                if (value?.file) {
                    const attachmentFile = value.file;
                    const extension = attachmentFile.name.split(".").pop();

                    formData.append(id, attachmentFile);
                    formData.append(`${id}_filename`, `${id}.${extension}`);
                }
                // Otherwise append normal values (color, width, etc.)
                else if (typeof value !== "object") {
                    formData.append(id, value);
                }
            });
            formData.append("asset_type", 1);
            const whiteLabelSuccessResp: any = await saveWhiteLabelImages(token, formData);
            setImagesSaving(false);
            if (whiteLabelSuccessResp.status && whiteLabelSuccessResp.data) {
                const results = whiteLabelSuccessResp.data[0];
                toastSuccess(results.msg);
                setWhiteLabelData(type, companyName, results.uploaded_files);
            } else {
                toastError(whiteLabelSuccessResp.error?.msg || "Failed to save white label settings. Please try again.");
            }
        } catch (err: any) {
            toastError(err?.error?.msg || 'Failed to save white label settings. Please try again.');
        } finally {
            setImagesSaving(false);
        }
    }

    const setWhiteLabelData = (type: WhiteLabelType, companyName: string, data: any) => {
        if (companyName) {
            document.title = companyName;
            setCompanyNameDetails(companyName);
        }
        if (data?.admin_header_image) {
            const favicon = document.querySelector("link[rel~='icon']");
            favicon?.setAttribute('href', data.admin_header_image);
        }
        const setterMap = {
            admin: setAdminFiles,
            snapHelp: setSnapHelpFiles,
            trackHelp: setDeviceFiles,
            pdf: setPdfFiles
        };

        setterMap[type]((prev: any) => ({
            ...prev,
            ...data
        }));
        if(type === 'admin')
            setWhiteLabelDataToSessionStorage(data, companyName);
    }

    return (
        <div className="p-8 space-y-6">

            <div className="grid grid-cols-2 gap-6">
                <div className="col-span-2">
                    <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
                        <TabsNav whiteLabelConfig={whiteLabelConfig} loading={loading} />

                        <TabsContent value="admin" className="space-y-6 mt-0 p-6">
                            <AdminWhiteLabel
                                adminFiles={adminFiles}
                                loading={loading}
                                companyNameDetails={companyNameDetails}
                                imagesSaving={imagesSaving}
                                onSave={saveAdminWhiteLabelling}
                            />
                        </TabsContent>

                        <TabsContent value="snapHelp" className="space-y-6 mt-0 p-6">
                            <SnapHelpWhiteLabel
                                snapHelpFiles={snapHelpFiles}
                                imagesSaving={imagesSaving}
                                onSave={saveAdminWhiteLabelling}
                            />
                        </TabsContent>

                        <TabsContent value="trackHelp" className="space-y-6 mt-0 p-6">
                            <DeviceWhiteLabel
                                deviceFiles={deviceFiles}
                                imagesSaving={imagesSaving}
                                onSave={saveAdminWhiteLabelling}
                            />
                        </TabsContent>

                        <TabsContent value="pdf" className="space-y-6 mt-0 p-6">
                            <PDFExport
                                pdfDetails={pdfFiles}
                                imagesSaving={imagesSaving}
                                onSave={saveAdminWhiteLabelling}
                            />
                        </TabsContent>
                    </Tabs>
                </div>
            </div>
        </div>
    )
}