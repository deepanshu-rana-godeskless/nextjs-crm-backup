import React, { useEffect, useState } from "react";
import { Dialog, DialogTitle, DialogDescription, DialogContent } from "@/components/ui/dialog";
import { getTicketDetails } from "../../services/index";
import { TicketDetails } from "../../types/ticket";
import { TicketDetailsView } from "../views/ticket-details-view";

interface TicketDetailsDialogProps {
    open: boolean;
    ticketId: number | string | null;
    token: string;
    onClose: () => void;
}

export function TicketDetailsDialog({ open, ticketId, token, onClose }: TicketDetailsDialogProps) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [details, setDetails] = useState<TicketDetails | null>(null);

    useEffect(() => {
        if (open && ticketId) {
            setLoading(true);
            setError(null);
            getTicketDetails(token, ticketId)
                .then((resp) => {
                    if (resp.status && resp.data?.[0]) {
                        setDetails(resp.data[0]);
                    } else {
                        setError("Could not fetch ticket details.");
                    }
                })
                .catch(() => setError("API error"))
                .finally(() => setLoading(false));
        } else {
            setDetails(null);
            setError(null);
        }
    }, [open, ticketId, token]);

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent>
                <DialogTitle>Ticket Details</DialogTitle>
                <DialogDescription>
                    View and edit details for this ticket.
                </DialogDescription>
                {loading ? (
                    <div className="p-6 text-center">Loading...</div>
                ) : error ? (
                    <div className="p-6 text-center text-destructive">{error}</div>
                ) : details ? (
                    <TicketDetailsView details={details} />
                ) : null}
            </DialogContent>
        </Dialog>
    );
}
