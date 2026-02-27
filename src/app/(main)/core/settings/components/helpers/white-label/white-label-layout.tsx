"use client"

import { Tabs, TabsContent } from "@/components/ui/tabs"
import LivePreview from "./live-preview"
import TabsNav from "./tabs-nav"
import { useEffect, useState } from "react"
import PDFExport from "./pdf-export"
import { authUtils } from "@/lib/auth-utils"
import { getWhiteLabelData, saveWhiteLabelImages } from "../../../services"
import { WhiteLabelConfig, WhiteLabelResponse } from "../../../types/white-label"
import { formatWhiteLabelData } from "../../../lib/white-label-utils"
import { toastSuccess } from "@/components/ui/sonner"
import AdminWhiteLabel from "./admin-white-label"
import DeviceWhiteLabel from "./devices-white-label"

export default function WhiteLabelLayout() {
    const token = authUtils.getToken() || '';
    const [loading, setLoading] = useState(false);
    // const [whiteLabelData, setWhiteLabelData] = useState<WhiteLabelConfig>(Object);
    const [adminFiles, setAdminFiles] = useState<any>(Object);
    const [deviceFiles, setDeviceFiles] = useState<any>(Object);
    const [pdfFiles, setPdfFiles] = useState<any>(Object);
    const [companyName, setCompanyName] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [imagesSaving, setImagesSaving] = useState(false);

    // Pdf Export
    const [coverPage, setCoverPage] = useState<string | null>(null);
    const [borderColor, setBorderColor] = useState("#000000");
    const [borderWidth, setBorderWidth] = useState(4);

    useEffect(() => {
        if (!token) return;
        getWhiteLabelAPIData();
    }, []);

    const getWhiteLabelAPIData = async () => {
        setLoading(true);
        try {
            const payload = {
                platform: 'all'
            }
            const whiteLabelResp: WhiteLabelResponse = await getWhiteLabelData(token, payload);
            setLoading(false);
            if (whiteLabelResp.status && whiteLabelResp.data) {
                const results = whiteLabelResp.data[0];
                // setWhiteLabelData(whiteLabelResp.data[0]);
                setAdminFiles(formatWhiteLabelData(results.admin_files));
                setDeviceFiles(formatWhiteLabelData(results.trackhelp_files));
                setPdfFiles(formatWhiteLabelData(results.pdf_files));
                setCompanyName(results.company_name);
            } else {
                setError(whiteLabelResp.error?.msg || "Failed to load white label data");
            }
        } catch (err: any) {
            setError(err?.error.msg || 'Failed to load white label data');
        } finally {
            setLoading(false);
        }
    };

    const saveAdminWhiteLabelling = async (data: any) => {
        console.log('data: ', data);
        // setImagesSaving(true);
        // try {
        //     const formData: any = new FormData();

        //     Object.entries(data).forEach(([id, fileDetails]: any) => {
        //         const attachmentFile = fileDetails?.file;

        //         if (!attachmentFile) return;

        //         const extension = attachmentFile.name.split(".").pop();

        //         formData.append(id, attachmentFile);
        //         formData.append(`${id}_filename`, `${id}.${extension}`);
        //     });
        //     formData.append("asset_type", 1);
        //     const whiteLabelSuccessResp: any = saveWhiteLabelImages(token, formData);
        //     setImagesSaving(false);
        //     if (whiteLabelSuccessResp.status && whiteLabelSuccessResp.data) {
        //         const results = whiteLabelSuccessResp.data[0];
        //         toastSuccess(results.msg);
        //     } else {
        //         setError(whiteLabelSuccessResp.error?.msg || "Failed to save white labelled images");
        //     }
        // } catch (err: any) {
        //     setError(err?.error.msg || 'Failed to save white labelled images');
        // } finally {
        //     setImagesSaving(false);
        // }
    }

    return (
        <div className="p-8 space-y-6">

            <div className="grid grid-cols-3 gap-6">
                <div className="col-span-2">
                    <Tabs defaultValue="admin" className="space-y-4">
                        <TabsNav />

                        <TabsContent value="admin" className="space-y-6 mt-0 p-6">
                            <AdminWhiteLabel
                                adminFiles={adminFiles}
                                companyName={companyName}
                                imagesSaving={imagesSaving}
                                onSave={saveAdminWhiteLabelling}
                            />
                        </TabsContent>

                        <TabsContent value="device" className="space-y-6 mt-0 p-6">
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

                <LivePreview />
            </div>
        </div>
    )
}