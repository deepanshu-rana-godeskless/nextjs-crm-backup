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
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ScrollArea } from '@/components/ui/scroll-area';
import KBFileUpload from '@/components/ui/kb-file-upload';
import { bulkUploadKnowledgeBases } from '../../../services';
import { extractErrorMessage } from '../../../lib/kb-utils';
import { toast } from 'sonner';
import { AlertCircle, CloudUpload, Download, List } from 'lucide-react';

interface BulkUploadKnowledgeBaseDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onUploadSuccess?: () => void;
}

// CSV sample content based on the attached sample file
const SAMPLE_CSV_CONTENT = `kb_name,external_kb_link,tags
ac vents,https://texasbuildmart.com/?gclid=CjwKCAjw3ueiBhBmEiwA4BhspDx00v0ReUqQVyLp-LMT9z4BAZeaknpTwaHNQYcUa72xB04YaVMLmBoCmVoQAvD_BwE,ac
solar power collection,https://www.sesolarsolutions.com/?gclid=CjwKCAjw3ueiBhBmEiwA4BhspDWroIGy1PNzLAXCNVymtaoI0ufhXofm5dtHFeqicivBfU-07JhWNRoC4-4QAvD_BwE,"solar,power"`;

const SAMPLE_CSV_FILENAME = 'knowledge_base_sample.csv';

export function BulkUploadKnowledgeBaseDialog({
    open,
    onOpenChange,
    onUploadSuccess,
}: BulkUploadKnowledgeBaseDialogProps) {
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
        URL.revokeObjectURL(url);
    }, []);

    const handleFileSelected = useCallback((selectedFile: File | null) => {
        setFile(selectedFile);
        setUploadError(null);
    }, []);

    const handleUpload = useCallback(async () => {
        if (!file) {
            setUploadError('Please select a CSV file');
            return;
        }

        // Validate file type
        if (!file.name.toLowerCase().endsWith('.csv') && file.type !== 'text/csv') {
            setUploadError('Please select a valid CSV file');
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
            const loadingToastId = toast.loading('Uploading knowledge bases...');

            const response = await bulkUploadKnowledgeBases(token, file);

            // Dismiss loading toast
            toast.dismiss(loadingToastId);

            if (response.status) {
                // Success case
                const successMessage =
                    response.data?.[0]?.msg ||
                    'Knowledge bases uploaded successfully';

                toast.success(successMessage);

                // Reset state and close dialog
                setFile(null);
                onOpenChange(false);

                // Call success callback for silent refresh
                onUploadSuccess?.();
            } else {
                // Error case
                const errorMsg = extractErrorMessage(response, 'Failed to upload knowledge bases');
                setUploadError(errorMsg);
                toast.error(errorMsg);
            }
        } catch (error: any) {
            console.error('Upload error:', error);
            const errorMessage = error?.message || 'An unexpected error occurred during upload';
            setUploadError(errorMessage);
            toast.error(errorMessage);
        } finally {
            setIsUploading(false);
        }
    }, [file, onOpenChange, onUploadSuccess]);

    const handleClose = useCallback(() => {
        if (isUploading) return; // Prevent closing during upload
        setFile(null);
        setUploadError(null);
        onOpenChange(false);
    }, [isUploading, onOpenChange]);

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent className="max-w-lg h-[85vh] flex flex-col overflow-hidden">
                <DialogHeader className="flex-shrink-0">
                    <DialogTitle className="flex items-center gap-2">
                        <CloudUpload className="h-5 w-5" />
                        Upload Bulk Knowledge Bases
                    </DialogTitle>
                    <DialogDescription>
                        Upload knowledge bases from a CSV file. Make sure to follow the format requirements.
                    </DialogDescription>
                </DialogHeader>

                <ScrollArea className="flex-1 min-h-0 pr-4">
                    <div className="space-y-4 pb-4">
                        {/* Instructions Card */}
                        <Alert>
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>
                                <div className="space-y-2">
                                    <p className="font-medium">
                                        To avoid any kind of issues, read the below points carefully before selecting a file.
                                    </p>
                                    <ol className="list-decimal list-inside space-y-1 text-sm">
                                        <li>
                                            Please use the sample file for reference to upload data, the header of your CSV file should be the same as the sample file.{" "}
                                            <button
                                                onClick={handleDownloadSample}
                                                className="text-blue-600 hover:text-blue-800 underline font-medium cursror-pointer"
                                                disabled={isUploading}
                                            >
                                                Click here to download the sample file.
                                            </button>
                                        </li>
                                        <li>The file should be in CSV format.</li>
                                        <li>The file should not contain more than 50 records.</li>
                                        <li>All the fields available in the sample file are mandatory.</li>
                                    </ol>
                                </div>
                            </AlertDescription>
                        </Alert>

                        {/* Required Columns */}
                        <div className="p-3 bg-slate-50 dark:bg-slate-900/20 rounded-md border">
                            <p className="text-sm font-medium mb-2">Required Columns:</p>
                            <div className="flex gap-3 text-xs">
                                {["kb_name", "external_kb_link", "tags"].map((col) => (
                                    <div
                                        key={col}
                                        className="flex items-center gap-1.5 px-2 py-1 rounded-md bg-slate-200/70 dark:bg-slate-800 text-muted-foreground"
                                    >
                                        <List className="h-3.5 w-3.5 shrink-0" />
                                        <code className="font-mono text-xs leading-none bg-transparent p-0">
                                            {col}
                                        </code>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* File Upload */}
                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <Download className="h-4 w-4 text-muted-foreground" />
                                <p className="text-sm font-medium">Select CSV File</p>
                            </div>

                            <KBFileUpload
                                file={file}
                                setFile={handleFileSelected}
                                disabled={isUploading}
                                accept=".csv,text/csv"
                            />

                            {uploadError && (
                                <Alert variant="destructive">
                                    <AlertCircle className="h-4 w-4" />
                                    <AlertDescription>{uploadError}</AlertDescription>
                                </Alert>
                            )}
                        </div>
                    </div>
                </ScrollArea>

                <DialogFooter className="flex-shrink-0 pt-4 border-t sm:justify-between">
                    <Button
                        variant="outline"
                        onClick={handleClose}
                        disabled={isUploading}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleUpload}
                        disabled={!file || isUploading}
                        className="gap-2"
                    >
                        {isUploading ? (
                            <>
                                <CloudUpload className="h-4 w-4 animate-pulse" />
                                Uploading...
                            </>
                        ) : (
                            <>
                                <CloudUpload className="h-4 w-4" />
                                Upload
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}