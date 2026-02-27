'use client';

import { useCallback, useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Alert } from '@/components/ui/alert';
import CSVUploader from '@/components/ui/csv-uploader';
import { uploadBulkRequestors } from '../../../services/index';
import { toast } from 'sonner';
import { AlertCircle, CloudUpload } from 'lucide-react';

interface BulkUploadDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onUploadSuccess?: () => void;
}

// CSV sample content
const SAMPLE_CSV_CONTENT = `first_name,last_name,email,country_code,phone_number,location
John,Doe,john.doe@example.com,+1,5551234567,"New York, NY"
Jane,Smith,jane.smith@example.com,+1,5559876543,"Los Angeles, CA"
Michael,Johnson,michael.j@example.com,+44,2071838750,"London, UK"`;

const SAMPLE_CSV_FILENAME = 'requestor_sample.csv';

export function BulkUploadDialog({
    open,
    onOpenChange,
    onUploadSuccess,
}: BulkUploadDialogProps) {
    const [file, setFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadError, setUploadError] = useState<string | null>(null);

    const handleDownloadSample = useCallback(() => {
        const blob = new Blob([SAMPLE_CSV_CONTENT], {
            type: 'text/csv;charset=utf-8;',
        });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', SAMPLE_CSV_FILENAME);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }, []);

    const handleUpload = useCallback(async () => {
        if (!file) {
            setUploadError('Please select a CSV file');
            return;
        }

        const token = localStorage.getItem('token');
        if (!token) {
            setUploadError('Authentication token not found');
            return;
        }

        setIsUploading(true);
        setUploadError(null);

        try {
            const loadingToastId = toast.loading('Uploading requestors...');

            const response = await uploadBulkRequestors(token, file);

            // Dismiss loading toast
            toast.dismiss(loadingToastId);

            if (response.status) {
                // Success case
                const successMessage =
                    response.data && response.data.length > 0
                        ? response.data[0].msg ||
                        'Requestors uploaded successfully'
                        : 'Requestors uploaded successfully';

                toast.success(successMessage);

                // Reset state and close dialog
                setFile(null);
                onOpenChange(false);

                // Call success callback for silent refresh
                onUploadSuccess?.();
            } else {
                // Error case
                let errorMsg = 'Failed to upload requestors';

                if (response.error) {
                    if (typeof response.error === 'object') {
                        const errorObj = response.error as Record<string, any>;
                        
                        // Check for error_code directly on the error object
                        if (errorObj.error_code === 3172) {
                            errorMsg = 'CSV upload limit exceeded. Please upload a file with a maximum of 50 records.';
                        } else if (errorObj.msg) {
                            errorMsg = errorObj.msg;
                        } else if (typeof errorObj.message === 'string') {
                            // fetchApi wraps non-OK responses with { message: rawText }
                            // Try to parse the message as JSON to extract nested error info
                            try {
                                const parsed = JSON.parse(errorObj.message);
                                if (parsed?.error?.error_code === 3172) {
                                    errorMsg = 'CSV upload limit exceeded. Please upload a file with a maximum of 50 records.';
                                } else {
                                    errorMsg = parsed?.error?.msg || parsed?.msg || errorObj.message;
                                }
                            } catch {
                                errorMsg = errorObj.message;
                            }
                        } else if (errorObj.detail) {
                            errorMsg = errorObj.detail;
                        }
                    } else if (typeof response.error === 'string') {
                        errorMsg = response.error;
                    }
                }

                setUploadError(errorMsg);
                toast.error(errorMsg);
            }
        } catch (error) {
            let errorMsg = 'An unexpected error occurred during upload';

            if (error instanceof Error) {
                errorMsg = error.message;
            }

            setUploadError(errorMsg);
            toast.error(errorMsg);
        } finally {
            setIsUploading(false);
        }
    }, [file, onOpenChange, onUploadSuccess]);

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
                    <DialogTitle>Upload Bulk Requestors</DialogTitle>
                    <DialogDescription>
                        Import multiple requestors from a CSV file. Download the
                        sample file to see the required format.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    {/* Instructions Card */}
                    <Card className="border border-blue-200 bg-blue-50 p-3 gap-4">
                        <h4 className="text-sm font-semibold text-blue-900">
                            CSV Format Requirements:
                        </h4>
                        <ul className="space-y-2 text-xs text-blue-800">
                            <li>
                                ✓ Columns:{' '}
                                <code className="rounded bg-white px-1 py-0.5">
                                    first_name, last_name, email, country_code,
                                    phone_number, location
                                </code>
                            </li>
                            <li>
                                ✓ All fields are required for each row
                            </li>
                            <li>
                                ✓ Email must be valid and unique
                            </li>
                            <li>
                                ✓ Maximum file size: 5 MB
                            </li>
                        </ul>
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
                        {isUploading ? 'Uploading...' : 'Upload Bulk Requestors'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
