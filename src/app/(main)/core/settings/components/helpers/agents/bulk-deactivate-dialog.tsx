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
import { AlertTriangle, CheckCircle2, XCircle, Ban } from 'lucide-react';
import { toast } from 'sonner';
import { bulkDeactivateAgents } from '../../../services/index';
import type { BulkDeactivateAgentResponse, DeactivatableAgent } from '../../../types/agents';

interface BulkDeactivateDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    selectedIds: number[];
    onDeactivateSuccess?: () => void;
}

type DialogStep = 'checking' | 'results' | 'confirming';

export function BulkDeactivateDialog({
    open,
    onOpenChange,
    selectedIds,
    onDeactivateSuccess,
}: BulkDeactivateDialogProps) {
    const [step, setStep] = useState<DialogStep>('checking');
    const [deactivatableAgents, setDeactivatableAgents] = useState<DeactivatableAgent[]>([]);
    const [blockedAgents, setBlockedAgents] = useState<DeactivatableAgent[]>([]);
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

                const response = await bulkDeactivateAgents(
                    token,
                    {
                        user_ids: selectedIds,
                        check_data: true,
                    }
                );

                if (!response.status) {
                    throw new Error('Failed to check deactivatable agents');
                }

                if (!response.data || response.data.length === 0) {
                    setError('No response data received from server');
                    setStep('results');
                    return;
                }

                const checkData = response.data[0];
                const deactivatable = checkData.deactivate_user || [];
                const blocked = checkData.user_list || [];
                
                setDeactivatableAgents(deactivatable);
                setBlockedAgents(blocked);
                setStep('results');

                // Show toast with check results
                if (deactivatable.length > 0 && blocked.length > 0) {
                    toast.info(
                        `${deactivatable.length} agent${deactivatable.length > 1 ? 's' : ''} can be deactivated. ${blocked.length} agent${blocked.length > 1 ? 's' : ''} cannot be deactivated.`
                    );
                } else if (deactivatable.length > 0) {
                    toast.info(
                        `${deactivatable.length} agent${deactivatable.length > 1 ? 's' : ''} can be deactivated.`
                    );
                } else if (blocked.length > 0) {
                    toast.warning(
                        `No agents can be deactivated. All ${blocked.length} selected agent${blocked.length > 1 ? 's' : ''} have active references.`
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

    const handleConfirmDeactivate = useCallback(async () => {
        if (deactivatableAgents.length === 0) return;

        setIsProcessing(true);
        const loadingToastId = toast.loading('Deactivating agents...');

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                throw new Error('Authentication token not found');
            }

            const response = await bulkDeactivateAgents(
                token,
                {
                    user_ids: deactivatableAgents.map((u) => u.id),
                    check_data: false,
                }
            );

            toast.dismiss(loadingToastId);

            if (!response.status) {
                throw new Error('Failed to deactivate agents');
            }

            toast.success(
                `Successfully deactivated ${deactivatableAgents.length} agent${deactivatableAgents.length > 1 ? 's' : ''}`
            );

            // Close dialog and reset
            onOpenChange(false);
            setStep('checking');
            setDeactivatableAgents([]);
            setBlockedAgents([]);
            setError(null);

            // Call success callback for silent refresh
            onDeactivateSuccess?.();
        } catch (err) {
            toast.dismiss(loadingToastId);
            const errorMsg =
                err instanceof Error
                    ? err.message
                    : 'An error occurred during deactivation';
            setError(errorMsg);
            toast.error(errorMsg);
        } finally {
            setIsProcessing(false);
        }
    }, [deactivatableAgents, onOpenChange, onDeactivateSuccess]);

    const handleCancel = useCallback(() => {
        if (!isProcessing) {
            onOpenChange(false);
            // Reset everything
            setTimeout(() => {
                setStep('checking');
                setDeactivatableAgents([]);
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
                            Validating which agents can be deactivated...
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                </AlertDialogContent>
            </AlertDialog>
        );
    }

    // Error state
    if (error && step === 'results' && deactivatableAgents.length === 0 && blockedAgents.length === 0) {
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
                        <AlertTriangle className="h-5 w-5 text-amber-500" />
                        Confirm Deactivation
                    </AlertDialogTitle>
                </AlertDialogHeader>

                <div className="space-y-4 py-4">
                    {/* Summary */}
                    <div className="space-y-1 text-sm">
                        <p>
                            You have selected <span className="font-semibold">{selectedIds.length}</span> agent{selectedIds.length !== 1 ? 's' : ''}.
                        </p>
                        {deactivatableAgents.length > 0 && (
                            <p className="text-green-600">
                                <span className="font-semibold text-green-600 dark:text-green-400">{deactivatableAgents.length} agent{deactivatableAgents.length !== 1 ? 's' : ''}</span> <span className='text-primary'>can be deactivated.</span>
                            </p>
                        )}
                        {blockedAgents.length > 0 && (
                            <p className="text-red-600">
                                <span className="font-semibold text-red-600 dark:text-red-400">{blockedAgents.length} agent{blockedAgents.length !== 1 ? 's' : ''}</span> <span className='text-primary'>{blockedAgents.length > 1 ? 'have' : 'has'} active references and cannot be deactivated.</span>
                            </p>
                        )}
                    </div>

                    <div className="space-y-3">
                        {/* Can be deactivated */}
                        {deactivatableAgents.length > 0 && (
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                                    <span className="text-xs font-semibold text-green-700 dark:text-green-300">
                                        ✓ CAN BE DEACTIVATED
                                    </span>
                                </div>
                                <ScrollArea className="h-40 border rounded-lg p-3">
                                    <div className="space-y-2">
                                        {deactivatableAgents.map((agent) => (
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

                        {/* Cannot be deactivated */}
                        {blockedAgents.length > 0 && (
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <XCircle className="h-4 w-4 text-red-600" />
                                    <span className="text-xs font-semibold text-red-700 dark:text-red-300">
                                        ✗ CANNOT BE DEACTIVATED (Active References)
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
                        {blockedAgents.length > 0 && deactivatableAgents.length === 0 && (
                            <p className="text-sm text-muted-foreground italic">
                                No agents can be deactivated. All selected agents have active references.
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
                        className="bg-amber-500 hover:bg-amber-600 text-white cursor-pointer"
                        onClick={handleConfirmDeactivate}
                        disabled={isProcessing || deactivatableAgents.length === 0}
                    >
                        <Ban className="mr-2 h-4 w-4" />
                        Confirm Deactivate ({deactivatableAgents.length})
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
