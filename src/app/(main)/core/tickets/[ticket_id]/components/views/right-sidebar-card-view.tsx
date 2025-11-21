import React from "react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Edit3 } from "lucide-react";
import { cn, formatToIST } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import type { TicketDetails } from "../../types/ticket-details";

/* Reusable small component for each row */
const DetailRow = ({
  label,
  value,
  className = "",
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  className?: string;
}) => (
  <div className={cn("flex items-center gap-2", className)}>
    <span className="text-xs font-medium text-muted-foreground min-w-[90px]">{label}</span>
    <span className="text-xs font-semibold tracking-tight text-foreground text-left flex-1 truncate">{value}</span>
  </div>
);

interface RightSidebarCardProps {
  ticket: TicketDetails | null;
}


export default function RightSidebarCard({ ticket }: RightSidebarCardProps) {
  if (!ticket) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        Loading ticket details...
      </div>
    );
  }

  return (
    <Card className="h-full p-4 rounded-lg shadow-sm overflow-y-auto bg-gray-50 dark:bg-background border">
      <div className="flex flex-col gap-4">
        {/* Section Title with Edit button */}
        <div className="flex items-center justify-between w-full">
          <Label className="text-lg font-semibold text-foreground">Details</Label>
          <Button variant="ghost" size="sm" aria-label="Edit details" className="p-2">
            <Edit3 className="w-3 h-3" />
          </Button>
        </div>

        {/* Ticket ID */}
        <DetailRow
          label="Ticket ID"
          value={
            <span className="bg-red-200 text-red-800 font-medium text-xs px-2 py-1 rounded">
              ID #{ticket.id}
            </span>
          }
        />

        {/* Subject */}
        <DetailRow
          label="Subject"
          value={
            <span className="max-w-[160px] truncate text-foreground inline-block">{ticket?.description}</span>
          }
        />

        <DetailRow label="Status" value={<span>{ticket.ticket_status}</span>} />

        {/* Priority as plain text */}
        <DetailRow label="Priority" value={<span>{ticket.ticket_priority}</span>} />

        <DetailRow label="Type" value={ticket.ticket_type} />

        <DetailRow label="Reported On" value={formatToIST(ticket.reported_date)} />

        <Label className="mt-2 text-lg font-semibold text-foreground">Requester Info</Label>

        <DetailRow label="Name" value={ticket.requestor_info.full_name || 'N/A'} />

        <DetailRow label="Email" value={ticket.requestor_info.email || 'N/A'} />

        <DetailRow label="Phone" value={ticket.requestor_info.phone_number || 'N/A'} />

        <Label className="mt-2 text-lg font-semibold text-foreground">Dispatcher Info</Label>

        <DetailRow label="Name" value={ticket.assign_dispatcher.full_name || 'N/A'} />

        <DetailRow label="Email" value={ticket.assign_dispatcher.email || 'N/A'} />

        <DetailRow label="Phone" value={ticket.assign_dispatcher.phone_number || 'N/A'} />

        <Label className="mt-2 text-lg font-semibold text-foreground">Location Info</Label>

        <DetailRow label="Location" value={ticket.location_address.location_name || 'N/A'} />

        <DetailRow
          label="Address"
          value={
            (ticket.location_address.street1
              ? `${ticket.location_address.street1}${ticket.location_address.city ? ', ' + ticket.location_address.city : ''}`
              : 'N/A')
          }
        />

        <DetailRow label="State" value={ticket.location_address.state || 'N/A'} />

        <DetailRow label="Country" value={ticket.location_address.country || 'N/A'} />

        <Label className="mt-2 text-lg font-semibold text-foreground">Additional Properties</Label>

        <DetailRow label="Tags" className="items-start"
          value={
            <span className="text-xs font-semibold tracking-tight text-foreground whitespace-normal break-words">
              {ticket.tags || "N/A"}
            </span>} />

        <DetailRow label="Skill" value={ticket.skill || 'N/A'} />

        <DetailRow label="Source" value={ticket.source || 'N/A'} />

        {/* Preferred Channel */}
        <DetailRow
          label={
            <>
              Preferred<br />Channel
            </>
          }
          value={
            Object.entries(ticket.preferred_channel_selected)
              .filter(([_, v]) => v)
              .map(([k]) => k.charAt(0).toUpperCase() + k.slice(1))
              .join(', ') || 'N/A'
          }
        />



      </div>
    </Card>
  );
}
