import React from "react";
import { TicketDetails } from "../../types/ticket";
import { Eye } from "lucide-react";

export function TicketDetailsView({ details }: { details: TicketDetails }) {
    return (
        <div className="p-4 space-y-4">
            <div className="flex items-center gap-2">
                <Eye className="h-5 w-5 text-primary" />
                <span className="font-bold text-lg">{details.name}</span>
            </div>
            <div className="text-sm text-muted-foreground">{details.ticket_status} &bull; {details.ticket_priority}</div>
            <div className="mt-2 text-base">{details.description}</div>
            <div className="grid grid-cols-2 gap-2 mt-4">
                <div><span className="font-medium">Reported:</span> {new Date(details.reported_date).toLocaleString()}</div>
                <div><span className="font-medium">Type:</span> {details.ticket_type}</div>
                <div><span className="font-medium">Source:</span> {details.source}</div>
                <div><span className="font-medium">Requester:</span> {details.requester_name} ({details.requester_email})</div>
                {/* Add more fields as needed, use helpers for formatting */}
            </div>
            {/* Attachments, tags, etc. can be added here */}
        </div>
    );
}
