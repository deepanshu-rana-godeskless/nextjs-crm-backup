"use client";

import { useCallback, useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import CSVUploader from "@/components/ui/csv-uploader";
import { bulkUploadInventory } from "../../services/index";
import { toast } from "sonner";
import { CloudUpload, Download } from "lucide-react";

// ============================================================================
// PROPS
// ============================================================================

interface BulkUploadInventoryDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onUploadSuccess?: () => void;
}

// ============================================================================
// SAMPLE CSV
// ============================================================================

const SAMPLE_CSV_CONTENT = `name,asset_code,serial_no,description,inv_asset_type,make,model,manufacturer,purchase_cost,parent_asset_serial_no,assigned_to
Sample Asset,AST-001,SN-001,A sample asset,Consumable,MakeX,ModelY,ManufacturerZ,100,,
Sample Part,PART-001,SN-002,A sample part,Consumable,,,50,SN-001,user@example.com`;

const SAMPLE_CSV_FILENAME = "inventory_bulk_upload_sample.csv";

// ============================================================================
// COMPONENT
// ============================================================================

export function BulkUploadInventoryDialog({
    open,
    onOpenChange,
    onUploadSuccess,
}: BulkUploadInventoryDialogProps) {
    const [file, setFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadError, setUploadError] = useState<string | null>(null);

    // Download sample CSV
    const handleDownloadSample = useCallback(() => {
        const blob = new Blob([SAMPLE_CSV_CONTENT], {
            type: "text/csv;charset=utf-8;",
        });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", SAMPLE_CSV_FILENAME);
        link.style.visibility = "hidden";
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }, []);

    // Upload handler
    const handleUpload = useCallback(async () => {
        if (!file) {
            setUploadError("Please select a CSV file");
            return;
        }

        const token = localStorage.getItem("token");
        if (!token) {
            setUploadError("Authentication token not found");
            return;
        }

        setIsUploading(true);
        setUploadError(null);

        try {
            const loadingToastId = toast.loading("Uploading inventory...");

            const response = await bulkUploadInventory(token, file);

            toast.dismiss(loadingToastId);

            if (response.result) {
                const successMessage =
                    response.error_data?.msg ||
                    "The CSV file uploaded successfully. We will send you a mail with details if there is any data failed to upload.";

                toast.success(successMessage);

                // Reset state and close dialog
                setFile(null);
                onOpenChange(false);

                // Call success callback for silent refresh
                onUploadSuccess?.();
            } else {
                let errorMsg = "Failed to upload inventory";

                if (response.error_data?.msg) {
                    errorMsg = response.error_data.msg;
                }

                setUploadError(errorMsg);
                toast.error(errorMsg);
            }
        } catch (error) {
            let errorMsg = "An unexpected error occurred during upload";

            if (error instanceof Error) {
                errorMsg = error.message;
            }

            setUploadError(errorMsg);
            toast.error(errorMsg);
        } finally {
            setIsUploading(false);
        }
    }, [file, onOpenChange, onUploadSuccess]);

    // Close handler
    const handleClose = useCallback(() => {
        if (!isUploading) {
            setFile(null);
            setUploadError(null);
            onOpenChange(false);
        }
    }, [isUploading, onOpenChange]);

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="max-w-xl">
                <DialogHeader>
                    <DialogTitle>Upload Bulk Inventory</DialogTitle>
                    <DialogDescription>
                        Import multiple inventory items from a CSV file. Download the
                        sample file to see the required format.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    {/* Instructions Card with ScrollArea */}
                    <Card className="border border-blue-200 bg-blue-50 p-3 gap-4">
                        <h4 className="text-sm font-semibold text-blue-900 mb-2">
                            CSV Format Requirements:
                        </h4>
                        <ScrollArea className="h-[160px]">
                            <ul className="space-y-2 text-xs text-blue-800 pr-3">
                                <li>
                                    1. Please use the sample file for reference to upload
                                    data, the header of your CSV file should be the same as
                                    the sample file.{" "}
                                    <button
                                        type="button"
                                        onClick={handleDownloadSample}
                                        className="text-blue-600 underline font-medium hover:text-blue-800"
                                    >
                                        Click here to download the sample file.
                                    </button>
                                </li>
                                <li>2. The file should be in CSV format.</li>
                                <li>
                                    3. The file should not contain more than 3000 records.
                                </li>
                                <li>
                                    4. To upload inventory the &apos;parent asset serial
                                    number&apos; column value should be blank.
                                </li>
                                <li>
                                    5. To upload Parts, please provide a valid &apos;parent
                                    asset serial number&apos;
                                </li>
                                <li>
                                    6. Assigned_to column is for assigning that particular
                                    asset to provided email user and will be in deployed
                                    state.
                                </li>
                            </ul>
                        </ScrollArea>
                    </Card>

                    {/* Download Sample Button */}
                    <div>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleDownloadSample}
                            className="w-full"
                        >
                            <Download className="h-4 w-4 mr-2" />
                            Download Sample CSV
                        </Button>
                    </div>

                    {/* CSV Uploader */}
                    <CSVUploader
                        file={file}
                        setFile={setFile}
                        onFileChange={(selectedFile: File | null) => {
                            setFile(selectedFile);
                            setUploadError(null);
                        }}
                        disabled={isUploading}
                    />

                    {/* Error message */}
                    {uploadError && (
                        <p className="text-xs text-destructive">{uploadError}</p>
                    )}
                </div>

                <DialogFooter className="gap-2 sm:justify-between">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handleClose}
                        disabled={isUploading}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="button"
                        onClick={handleUpload}
                        disabled={!file || isUploading}
                    >
                        <CloudUpload className="size-4" />
                        {isUploading ? "Uploading..." : "Upload"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
