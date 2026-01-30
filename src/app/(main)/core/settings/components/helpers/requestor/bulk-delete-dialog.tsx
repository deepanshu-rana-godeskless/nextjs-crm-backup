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
import { bulkDeleteRequestors } from '../../../services/index';
import type { BulkDeleteResponse, BulkDeleteUser } from '../../../types/requestor';

interface BulkDeleteDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    selectedIds: number[];
    onDeleteSuccess?: () => void;
}

type DialogStep = 'checking' | 'results' | 'confirming';

export function BulkDeleteDialog({
    open,
    onOpenChange,
    selectedIds,
    onDeleteSuccess,
}: BulkDeleteDialogProps) {
    const [step, setStep] = useState<DialogStep>('checking');
    const [deletableUsers, setDeletableUsers] = useState<BulkDeleteUser[]>([]);
    const [blockedUsers, setBlockedUsers] = useState<BulkDeleteUser[]>([]);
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

                const response = await bulkDeleteRequestors(
                    token,
                    {
                        check_data: true,
                        req_ids: selectedIds,
                    }
                );

                if (!response.status) {
                    throw new Error('Failed to check deletable requestors');
                }

                if (!response.data || response.data.length === 0) {
                    setError('No response data received from server');
                    setStep('results');
                    return;
                }

                const checkData = response.data[0];
                const deletable = checkData.delete_user || [];
                const blocked = checkData.user_list || [];
                
                setDeletableUsers(deletable);
                setBlockedUsers(blocked);
                setStep('results');

                // Show toast with check results
                if (deletable.length > 0 && blocked.length > 0) {
                    toast.info(
                        `${deletable.length} requestor${deletable.length > 1 ? 's' : ''} can be deleted. ${blocked.length} requestor${blocked.length > 1 ? 's' : ''} cannot be deleted.`
                    );
                } else if (deletable.length > 0) {
                    toast.info(
                        `${deletable.length} requestor${deletable.length > 1 ? 's' : ''} can be deleted.`
                    );
                } else if (blocked.length > 0) {
                    toast.warning(
                        `No requestors can be deleted. All ${blocked.length} selected requestor${blocked.length > 1 ? 's' : ''} have active references.`
                    );
                }
            } catch (err) {
                const errorMsg =
                    err instanceof Error
                        ? err.message
                        : 'An error occurred while checking requestors';
                setError(errorMsg);
                setStep('results');
            } finally {
                setIsProcessing(false);
            }
        };

        performCheck();
    }, [open, selectedIds]);

    const handleConfirmDelete = useCallback(async () => {
        if (deletableUsers.length === 0) return;

        setIsProcessing(true);
        const loadingToastId = toast.loading('Deleting requestors...');

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                throw new Error('Authentication token not found');
            }

            const response = await bulkDeleteRequestors(
                token,
                {
                    check_data: false,
                    req_ids: deletableUsers.map((u) => u.id),
                }
            );

            toast.dismiss(loadingToastId);

            if (!response.status) {
                throw new Error('Failed to delete requestors');
            }

            toast.success(
                `Successfully deleted ${deletableUsers.length} requestor${deletableUsers.length > 1 ? 's' : ''}`
            );

            // Close dialog and reset
            onOpenChange(false);
            setStep('checking');
            setDeletableUsers([]);
            setBlockedUsers([]);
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
    }, [deletableUsers, onOpenChange, onDeleteSuccess]);

    const handleCancel = useCallback(() => {
        if (!isProcessing) {
            onOpenChange(false);
            // Reset everything
            setTimeout(() => {
                setStep('checking');
                setDeletableUsers([]);
                setBlockedUsers([]);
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
                            Checking Requestors
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            Validating which requestors can be deleted...
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                </AlertDialogContent>
            </AlertDialog>
        );
    }

    // Error state
    if (error && step === 'results' && deletableUsers.length === 0 && blockedUsers.length === 0) {
        return (
            <AlertDialog open={open} onOpenChange={handleCancel}>
                <AlertDialogContent className="max-w-md">
                    <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2">
                            <AlertTriangle className="h-5 w-5 text-amber-500" />
                            Error Checking Requestors
                        </AlertDialogTitle>
                        <AlertDialogDescription asChild>
                            <p className="text-sm text-destructive mt-2">{error}</p>
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <Button variant="outline" onClick={handleCancel} className="cursor-pointer">
                            Close
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        );
    }

    // No deletable users state
    if (deletableUsers.length === 0 && blockedUsers.length > 0) {
        return (
            <AlertDialog open={open} onOpenChange={handleCancel}>
                <AlertDialogContent className="max-w-md max-h-[85vh] flex flex-col">
                    <AlertDialogHeader className="flex-shrink-0">
                        <AlertDialogTitle className="flex items-center gap-2">
                            <AlertTriangle className="h-5 w-5 text-amber-500" />
                            Cannot Delete Requestors
                        </AlertDialogTitle>
                    </AlertDialogHeader>

                    <AlertDialogDescription asChild>
                        <div className="space-y-3 flex-1 overflow-hidden flex flex-col">
                            <p className="text-sm text-amber-600 dark:text-amber-400">
                                All {blockedUsers.length} selected requestor{blockedUsers.length > 1 ? 's' : ''} have
                                active references and cannot be deleted. These users appear in active visits or other
                                entities.
                            </p>

                            <div className="rounded-md border">
                                <ScrollArea className="h-68 w-full">
                                    <div className="p-2 space-y-2 w-full">
                                        {blockedUsers.map((user) => (
                                            <div
                                                key={user.id}
                                                className="flex items-center gap-2 p-2 bg-red-50 dark:bg-red-950/20 rounded-md w-full"
                                            >
                                                <XCircle className="h-4 w-4 text-red-500 flex-shrink-0" />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium text-foreground truncate">
                                                        {user.full_name}
                                                    </p>
                                                </div>
                                                <Badge variant="destructive" className="flex-shrink-0">
                                                    #{user.id}
                                                </Badge>
                                            </div>
                                        ))}
                                    </div>
                                </ScrollArea>
                            </div>
                        </div>
                    </AlertDialogDescription>

                    <AlertDialogFooter className="flex-shrink-0">
                        <Button variant="outline" onClick={handleCancel} className='cursor-pointer'>
                            Close
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        );
    }

    // Results state - has deletable users
    return (
        <AlertDialog open={open} onOpenChange={handleCancel}>
            <AlertDialogContent className="max-w-md max-h-[85vh] flex flex-col">
                <AlertDialogHeader className="flex-shrink-0">
                    <AlertDialogTitle className="flex items-center gap-2">
                        {step === 'confirming' ? (
                            <>
                                <div className="animate-spin">⏳</div>
                                Deleting Requestors
                            </>
                        ) : (
                            <>
                                <AlertTriangle className="h-5 w-5 text-amber-500" />
                                Confirm Deletion
                            </>
                        )}
                    </AlertDialogTitle>
                </AlertDialogHeader>

                <AlertDialogDescription asChild>
                    <div className="space-y-4 flex-1 overflow-hidden flex flex-col">
                        {/* Summary */}
                        <div className="text-sm text-foreground space-y-2">
                            <p>
                                You have selected{' '}
                                <span className="font-semibold">{selectedIds.length} requestor{selectedIds.length > 1 ? 's' : ''}</span>
                                .
                            </p>
                            <p>
                                <span className="font-semibold text-green-600 dark:text-green-400">
                                    {deletableUsers.length} requestor{deletableUsers.length > 1 ? 's' : ''}{' '}
                                </span>
                                {deletableUsers.length > 1 ? 'can' : 'can'} be deleted.
                                {blockedUsers.length > 0 && (
                                    <>
                                        <br />
                                        <span className="font-semibold text-red-600 dark:text-red-400">
                                            {blockedUsers.length} requestor{blockedUsers.length > 1 ? 's' : ''}{' '}
                                        </span>
                                        {blockedUsers.length > 1 ? 'have' : 'has'} active references and cannot be deleted.
                                    </>
                                )}
                            </p>
                        </div>

                        {/* Deletable Users */}
                        <div className="space-y-2 flex-1 overflow-hidden flex flex-col min-h-0">
                            <p className="text-xs font-semibold text-green-700 dark:text-green-300">
                                ✓ CAN BE DELETED
                            </p>
                            <div className="rounded-md border border-green-200">
                                <ScrollArea className="h-32 w-full">
                                    <div className="p-2 space-y-2 w-full">
                                        {deletableUsers.map((user) => (
                                            <div
                                                key={user.id}
                                                className="flex items-center gap-2 p-2 bg-green-50 dark:bg-green-950/20 rounded-md w-full"
                                            >
                                                <CheckCircle2 className="h-4 w-4 text-green-600 flex-shrink-0" />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium text-foreground truncate">
                                                        {user.full_name}
                                                    </p>
                                                </div>
                                                <Badge variant="outline" className="flex-shrink-0">
                                                    #{user.id}
                                                </Badge>
                                            </div>
                                        ))}
                                    </div>
                                </ScrollArea>
                            </div>
                        </div>

                        {/* Blocked Users (if any) */}
                        {blockedUsers.length > 0 && (
                            <div className="space-y-2 flex-1 overflow-hidden flex flex-col min-h-0">
                                <p className="text-xs font-semibold text-red-700 dark:text-red-300">
                                    ✗ CANNOT BE DELETED (Active References)
                                </p>
                                <div className="rounded-md border border-red-200">
                                    <ScrollArea className="h-32 w-full">
                                        <div className="p-2 space-y-2 w-full">
                                            {blockedUsers.map((user) => (
                                                <div
                                                    key={user.id}
                                                    className="flex items-center gap-2 p-2 bg-red-50 dark:bg-red-950/20 rounded-md w-full"
                                                >
                                                    <XCircle className="h-4 w-4 text-red-500 flex-shrink-0" />
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-sm font-medium text-foreground truncate">
                                                            {user.full_name}
                                                        </p>
                                                    </div>
                                                    <Badge variant="destructive" className="flex-shrink-0">
                                                        #{user.id}
                                                    </Badge>
                                                </div>
                                            ))}
                                        </div>
                                    </ScrollArea>
                                </div>
                            </div>
                        )}
                    </div>
                </AlertDialogDescription>

                <AlertDialogFooter className="flex-shrink-0 gap-2 sm:justify-between">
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
                        disabled={isProcessing || deletableUsers.length === 0}
                        className="cursor-pointer"
                    >
                        {isProcessing ? (
                            <>
                                <span className="animate-spin mr-2">⏳</span>
                                Deleting...
                            </>
                        ) : (
                            <>
                                <Trash2 className="mr-2 h-4 w-4" />
                                Confirm Delete {deletableUsers.length > 0 ? `(${deletableUsers.length})` : ''}
                            </>
                        )}
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
