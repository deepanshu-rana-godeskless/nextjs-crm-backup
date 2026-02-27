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
import { ScrollArea } from '@/components/ui/scroll-area';
import CSVUploader from '@/components/ui/csv-uploader';
import { uploadBulkAgents } from '../../../services/index';
import { toast } from 'sonner';
import { CloudUpload, Download, Loader2 } from 'lucide-react';

interface BulkUploadAgentDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onUploadSuccess?: () => void;
}

// CSV sample content for agents
const SAMPLE_CSV_CONTENT = `email,agent_type,first_name,last_name,group,location,manager,skill,assigned_location
steve.queen@yopmail.com,Field Agent,Steve, Mcqueen,['Change Team'],"Balewadi Rd, Near Trios Cafe,Pune, Maharashtra 411045", flintoff@yopmail.com,"Electrical,Plumbing","kety.j@yopmail.com, lucas@yopmail.com"`;

const SAMPLE_CSV_FILENAME = 'sample_agent.csv';

export function BulkUploadAgentDialog({
    open,
    onOpenChange,
    onUploadSuccess,
}: BulkUploadAgentDialogProps) {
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
            const loadingToastId = toast.loading('Uploading agents...');

            const response = await uploadBulkAgents(token, file);

            // Dismiss loading toast
            toast.dismiss(loadingToastId);

            if (response.status) {
                // Success case
                const successMessage =
                    response.data && response.data.length > 0
                        ? response.data[0].msg ||
                          'Agents uploaded successfully'
                        : 'Agents uploaded successfully';

                toast.success(successMessage);

                // Reset state and close dialog
                setFile(null);
                onOpenChange(false);

                // Call success callback for silent refresh
                onUploadSuccess?.();
            } else {
                // Error case
                let errorMsg = 'Failed to upload agents';

                if (response.error) {
                    if (typeof response.error === 'object') {
                        const errorObj = response.error as Record<string, any>;
                        errorMsg = errorObj.message || errorObj.detail || errorMsg;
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
            <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col p-0">
                <DialogHeader className="px-6 pt-6 flex-shrink-0">
                    <DialogTitle className="flex items-center gap-2">
                        <CloudUpload className="h-5 w-5 text-muted-foreground" />
                        Upload Bulk Agents
                    </DialogTitle>
                    <DialogDescription>
                        Import multiple Field Agents and Field Managers from a CSV file.
                    </DialogDescription>
                </DialogHeader>

                <ScrollArea className="flex-1 px-6">
                    <div className="space-y-4 pb-4">
                        {/* Instructions Card */}
                        <Card className="border border-blue-200 bg-blue-50 dark:bg-blue-950/30 dark:border-blue-800 px-3 py-3 overflow-hidden">
                            <h4 className="text-sm font-semibold text-blue-900 dark:text-blue-100 mb-3 flex-shrink-0">
                                Please carefully review the following guidelines before uploading a file:
                            </h4>
                            <ScrollArea className="h-24 pr-4">
                                <ol className="space-y-2 text-xs text-blue-800 dark:text-blue-200 list-decimal list-inside pr-4">
                                    <li>
                                        <strong>Reference the Sample File:</strong> Use the provided sample file as a reference for uploading your data. The headers in your CSV file must match exactly with those in the sample file. You can download the sample file by{' '}
                                        <button
                                            type="button"
                                            onClick={handleDownloadSample}
                                            className="text-blue-600 dark:text-blue-400 underline hover:text-blue-800 dark:hover:text-blue-300 font-medium"
                                        >
                                            clicking here
                                        </button>.
                                    </li>
                                    <li>
                                        <strong>CSV Format:</strong> Ensure that the file format is CSV.
                                    </li>
                                    <li>
                                        <strong>Record Limit:</strong> The file should contain no more than 50 records.
                                    </li>
                                    <li>
                                        <strong>Mandatory Fields:</strong> All fields in the sample file are mandatory, except for &apos;manager&apos;, &apos;skill&apos; and &apos;assigned_location&apos;. Please ensure these fields are correctly filled as per your data.
                                    </li>
                                    <li>
                                        <strong>Email Field:</strong>
                                        <ul className="ml-4 mt-1 space-y-1 list-disc list-inside">
                                            <li>If &apos;email&apos; field contains invalid email address or it is empty, the agent will not be created.</li>
                                            <li>If multiple records share the same &apos;email address&apos; field, the details from the last entry will override all fields, except for &apos;skills&apos; and &apos;assigned_location&apos;. The &apos;skills&apos; and &apos;assigned_location&apos; values from each duplicate record will be combined and applied to the agent.</li>
                                        </ul>
                                    </li>
                                    <li>
                                        <strong>Skill Field:</strong> The &apos;skill&apos; field must contain the name of an existing skill in GoDeskless. If an invalid skill is provided, the agent will be created but not assigned a skill.
                                    </li>
                                    <li>
                                        <strong>Manager Field:</strong> The &apos;manager&apos; field should contain the valid email address of the manager. If an invalid or inactive manager email is provided, the agent will be created but will not be assigned a manager.
                                    </li>
                                    <li>
                                        <strong>Group Field:</strong> The &apos;group&apos; field should contain the name of an existing group in GoDeskless, using the same format provided in the CSV.
                                    </li>
                                    <li>
                                        <strong>Agent Type:</strong> The &apos;agent_type&apos; field must be one of the following: Field Manager, Field Agent, or Troubleshooter.
                                    </li>
                                    <li>
                                        <strong>Assigned Location:</strong> If any email in the &apos;assigned_location&apos; field is invalid, an error message will be sent. However, entries with valid emails will be created accordingly.
                                    </li>
                                    <li>
                                        <strong>Data Sync:</strong> If you&apos;ve added or updated a Requestor in Freshservice, please wait until the data has fully synced in line with the system&apos;s syncing schedule.
                                    </li>
                                </ol>
                            </ScrollArea>
                            <p className="text-xs text-blue-700 dark:text-blue-300 mt-3 italic flex-shrink-0">
                                An email detailing any errors from the uploaded file will be sent to the Uploader&apos;s email address.
                            </p>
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
                                <Download className="mr-2 h-4 w-4" />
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

                        {/* Error Message */}
                        {uploadError && (
                            <p className="text-sm text-destructive">{uploadError}</p>
                        )}
                    </div>
                </ScrollArea>

                <DialogFooter className="gap-2 sm:justify-between px-6 pb-6 pt-4 border-t flex-shrink-0">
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
                        {isUploading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Uploading...
                            </>
                        ) : (
                            <>
                                <CloudUpload className="mr-2 h-4 w-4" />
                                Upload Bulk Agents
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
