'use client';

import { useCallback, useEffect, useState } from 'react';
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AlertTriangle, CheckCircle2, XCircle, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { bulkDeleteAgents } from '../../../services/index';
import type { BulkDeleteAgentResponse, DeletableAgent } from '../../../types/agents';

interface BulkDeleteAgentDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    selectedIds: number[];
    onDeleteSuccess?: () => void;
}

type DialogStep = 'checking' | 'results' | 'confirming';

export function BulkDeleteAgentDialog({
    open,
    onOpenChange,
    selectedIds,
    onDeleteSuccess,
}: BulkDeleteAgentDialogProps) {
    const [step, setStep] = useState<DialogStep>('checking');
    const [deletableAgents, setDeletableAgents] = useState<DeletableAgent[]>([]);
    const [blockedAgents, setBlockedAgents] = useState<DeletableAgent[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);

    // Fetch check on dialog open
    useEffect(() => {
        if (!open || selectedIds.length === 0) return;

        const performCheck = async () => {
            setIsProcessing(true);
            setError(null);

            try {
                const token = localStorage.getItem('token');
                if (!token) {
                    setError('Authentication token not found');
                    setStep('results');
                    return;
                }

                const response = await bulkDeleteAgents(
                    token,
                    {
                        user_ids: selectedIds,
                        check_data: true,
                    }
                );

                if (!response.status) {
                    throw new Error('Failed to check deletable agents');
                }

                if (!response.data || response.data.length === 0) {
                    setError('No response data received from server');
                    setStep('results');
                    return;
                }

                const checkData = response.data[0];
                const deletable = checkData.delete_user || [];
                const blocked = checkData.user_list || [];
                
                setDeletableAgents(deletable);
                setBlockedAgents(blocked);
                setStep('results');

                // Show toast with check results
                if (deletable.length > 0 && blocked.length > 0) {
                    toast.info(
                        `${deletable.length} agent${deletable.length > 1 ? 's' : ''} can be deleted. ${blocked.length} agent${blocked.length > 1 ? 's' : ''} cannot be deleted.`
                    );
                } else if (deletable.length > 0) {
                    toast.info(
                        `${deletable.length} agent${deletable.length > 1 ? 's' : ''} can be deleted.`
                    );
                } else if (blocked.length > 0) {
                    toast.warning(
                        `No agents can be deleted. All ${blocked.length} selected agent${blocked.length > 1 ? 's' : ''} have active references.`
                    );
                }
            } catch (err) {
                const errorMsg =
                    err instanceof Error
                        ? err.message
                        : 'An error occurred while checking agents';
                setError(errorMsg);
                setStep('results');
            } finally {
                setIsProcessing(false);
            }
        };

        performCheck();
    }, [open, selectedIds]);

    const handleConfirmDelete = useCallback(async () => {
        if (deletableAgents.length === 0) return;

        setIsProcessing(true);
        const loadingToastId = toast.loading('Deleting agents...');

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                throw new Error('Authentication token not found');
            }

            const response = await bulkDeleteAgents(
                token,
                {
                    user_ids: deletableAgents.map((u) => u.id),
                    check_data: false,
                }
            );

            toast.dismiss(loadingToastId);

            if (!response.status) {
                throw new Error('Failed to delete agents');
            }

            toast.success(
                `Successfully deleted ${deletableAgents.length} agent${deletableAgents.length > 1 ? 's' : ''}`
            );

            // Close dialog and reset
            onOpenChange(false);
            setStep('checking');
            setDeletableAgents([]);
            setBlockedAgents([]);
            setError(null);

            // Call success callback for silent refresh
            onDeleteSuccess?.();
        } catch (err) {
            toast.dismiss(loadingToastId);
            const errorMsg =
                err instanceof Error
                    ? err.message
                    : 'An error occurred during deletion';
            setError(errorMsg);
            toast.error(errorMsg);
        } finally {
            setIsProcessing(false);
        }
    }, [deletableAgents, onOpenChange, onDeleteSuccess]);

    const handleCancel = useCallback(() => {
        if (!isProcessing) {
            onOpenChange(false);
            // Reset everything
            setTimeout(() => {
                setStep('checking');
                setDeletableAgents([]);
                setBlockedAgents([]);
                setError(null);
            }, 0);
        }
    }, [isProcessing, onOpenChange]);

    // Render loading state
    if (step === 'checking' && isProcessing) {
        return (
            <AlertDialog open={open} onOpenChange={handleCancel}>
                <AlertDialogContent className="max-w-md">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2">
                            <div className="animate-spin">⏳</div>
                            Checking Agents
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            Validating which agents can be deleted...
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                </AlertDialogContent>
            </AlertDialog>
        );
    }

    // Error state
    if (error && step === 'results' && deletableAgents.length === 0 && blockedAgents.length === 0) {
        return (
            <AlertDialog open={open} onOpenChange={handleCancel}>
                <AlertDialogContent className="max-w-md">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2 text-destructive">
                            <AlertTriangle className="h-5 w-5" />
                            Error
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-foreground">
                            {error}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <Button onClick={handleCancel} variant="outline">
                            Close
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        );
    }

    // Results state
    return (
        <AlertDialog open={open} onOpenChange={handleCancel}>
            <AlertDialogContent className="max-w-lg">
                <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2">
                        <AlertTriangle className="h-5 w-5 text-destructive" />
                        Confirm Deletion
                    </AlertDialogTitle>
                </AlertDialogHeader>

                <div className="space-y-4 pb-4">
                    {/* Summary */}
                    <div className="space-y-1 text-sm">
                        <p>
                            You have selected <span className="font-semibold">{selectedIds.length}</span> agent{selectedIds.length !== 1 ? 's' : ''}.
                        </p>
                        {deletableAgents.length > 0 && (
                            <p className="text-green-600">
                                <span className="font-semibold">{deletableAgents.length} agent{deletableAgents.length !== 1 ? 's' : ''}</span> <span className='text-primary'>can be deleted.</span>
                            </p>
                        )}
                        {blockedAgents.length > 0 && (
                            <p className="text-red-600">
                                <span className="font-semibold">{blockedAgents.length}</span> agent{blockedAgents.length !== 1 ? 's' : ''} <span className='text-primary'> {blockedAgents.length !== 1 ? 'have' : 'has'} active references and cannot be deleted.</span>
                            </p>
                        )}
                    </div>

                    <div className="space-y-3">
                        {/* Can be deleted */}
                        {deletableAgents.length > 0 && (
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                                    <span className="text-sm font-semibold text-green-600 uppercase">
                                        Can be deleted
                                    </span>
                                </div>
                                <ScrollArea className="h-40 border rounded-lg p-3">
                                    <div className="space-y-2">
                                        {deletableAgents.map((agent) => (
                                            <div
                                                key={agent.id}
                                                className="flex items-center gap-2 p-2 bg-green-50 dark:bg-green-950/20 rounded-md w-full justify-between"
                                            >
                                                <span className="text-sm font-medium text-foreground truncate">{agent.full_name}</span>
                                                <Badge variant="outline" className="ml-2">
                                                    #{agent.id}
                                                </Badge>
                                            </div>
                                        ))}
                                    </div>
                                </ScrollArea>
                            </div>
                        )}

                        {/* Cannot be deleted */}
                        {blockedAgents.length > 0 && (
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <XCircle className="h-4 w-4 text-red-600" />
                                    <span className="text-sm font-semibold text-red-600 uppercase">
                                        Cannot be deleted (Active References)
                                    </span>
                                </div>
                                <ScrollArea className="h-40 border rounded-lg p-3">
                                    <div className="space-y-2">
                                        {blockedAgents.map((agent) => (
                                            <div
                                                key={agent.id}
                                                className="flex items-center gap-2 p-2 bg-red-50 dark:bg-red-950/20 rounded-md w-full justify-between"
                                            >
                                                <span className="text-sm font-medium text-foreground truncate">{agent.full_name}</span>
                                                <Badge variant="destructive" className="ml-2">
                                                    #{agent.id}
                                                </Badge>
                                            </div>
                                        ))}
                                    </div>
                                </ScrollArea>
                            </div>
                        )}

                        {/* All blocked */}
                        {blockedAgents.length > 0 && deletableAgents.length === 0 && (
                            <p className="text-sm text-muted-foreground italic">
                                No agents can be deleted. All selected agents have active references.
                            </p>
                        )}
                    </div>
                </div>

                <AlertDialogFooter className='sm:justify-between'>
                    <Button
                        variant="outline"
                        onClick={handleCancel}
                        disabled={isProcessing}
                        className='cursor-pointer'
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="destructive"
                        onClick={handleConfirmDelete}
                        disabled={isProcessing || deletableAgents.length === 0}
                        className='cursor-pointer hover:bg-red-600 bg-red-500 text-white'
                    >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Confirm Delete ({deletableAgents.length})
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
