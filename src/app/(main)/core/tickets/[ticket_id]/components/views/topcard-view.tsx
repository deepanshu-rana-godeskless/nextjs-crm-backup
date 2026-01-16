import React, { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Ticket, Copy, CopyCheck, Edit } from "lucide-react";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import type { TicketDetails } from "../../types/ticket-details";
import { formatToRelativeTime, formatToIST,formatToISTDateOnly } from "@/lib/utils";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { CreateTicketSheet } from "../../../components/containers/create-ticket-sheet";
import { getCrmType } from "../../../lib/ticket-utils";

interface TopCardProps {
  ticket: TicketDetails | null;
  onTicketUpdate?: (updatedTicket: any) => void;
}

export default function TopCard({ ticket, onTicketUpdate }: TopCardProps) {
  const [copied, setCopied] = useState(false);
  const [detailEditSheetOpen, setDetailEditSheetOpen] = useState(false);
  const requestor = ticket?.requestor_info || {};
  const phone =
    requestor.country_code && requestor.phone_number
      ? `${requestor.country_code} ${requestor.phone_number}`
      : null;
  
  // Memoized CRM type detection
  const crmType = React.useMemo(() => getCrmType(), []);

  const handleCopy = async () => {
    if (!phone) return;
    await navigator.clipboard.writeText(phone);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };


  if (!ticket) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        No ticket data available
      </div>
    );
  }

  return (
    <div className="flex items-start gap-4 min-w-0">
      {/* Icon */}
      <Avatar className="h-14 w-14 bg-primary/5 text-primary rounded-md shrink-0">
        <AvatarFallback className="bg-primary/10 text-primary rounded-md">
          <Ticket className="h-7 w-7 -rotate-45" />
        </AvatarFallback>
      </Avatar>

      {/* Content */}
      <div className="flex flex-col min-w-0 gap-1">
        {/* Title */}
        <div className="flex items-start gap-2 min-w-0">
          <Tooltip>
            <TooltipTrigger asChild>
              <h1
                className="
                  text-lg font-semibold text-foreground truncate cursor-default
                  max-w-[65vw] sm:max-w-[70vw] md:max-w-[75vw] lg:max-w-[950px]
                "
              >
                {ticket.name}
              </h1>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="max-w-sm">
              {ticket.name}
            </TooltipContent>
          </Tooltip>
          
          {/* Edit Button */} 
          {/*/ Commented it out - to do : will uncomment when integrating full edit functionality in topcard */}
          {/* {crmType === "GoDeskless" && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setDetailEditSheetOpen(true)}
                  className="shrink-0 p-2 h-auto"
                  aria-label="Edit ticket details"
                >
                  Edit
                  <Edit className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                Edit ticket details
              </TooltipContent>
            </Tooltip>
          )} */}
        </div>

        {/* Metadata */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <div className="text-sm text-foreground">
            Ticket ID{" "}
            {/* Ticket ID */}
            <span className="bg-muted px-2 py-0.5 rounded">
              #{ticket.id}
            </span>

            {/* Reported Time with Popover */}
            <Popover>
              <PopoverTrigger asChild>
                <span className="cursor-pointer ml-2">
                  Reported{" "}
                  <span className="text-foreground underline underline-offset-2">
                    {ticket.reported_date
                      ? formatToRelativeTime(ticket.reported_date)
                      : "—"}
                  </span>
                </span>
              </PopoverTrigger>

              <PopoverContent
                side="bottom"
                align="start"
                className="w-80 rounded-lg border bg-background p-3 shadow-md"
              >
                {ticket.reported_date ? (
                  <div className="flex flex-col gap-4 text-sm">
                    {/* Date + Time (same row) */}
                    <div className="flex items-start justify-between gap-4">
                      {/* Date */}
                      <div>
                        <p className="text-xs text-muted-foreground">Reported on</p>
                        <p className="text-md font-semibold mt-2">
                          {formatToISTDateOnly(ticket.reported_date)}
                        </p>
                      </div>

                      {/* Time */}
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">Time</p>
                        <p className="text-md font-semibold mt-2">
                          {formatToIST(ticket.reported_date, {
                            year: undefined,
                            month: undefined,
                            day: undefined,
                            hour: "2-digit",
                            minute: "2-digit",
                            hour12: true,
                          })}
                        </p>
                      </div>
                    </div>

                    <Separator />

                    {/* Timezone */}
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Timezone</span>
                      <span className="font-medium text-foreground">
                        {ticket.timezone || "N/A"}
                      </span>
                    </div>

                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No report data available
                  </p>
                )}
              </PopoverContent>

            </Popover>

            {/* Requestor */}
            <Popover
              onOpenChange={(open) => {
                if (!open) setCopied(false); // resets copied state when popover closes
              }}
            >
              <PopoverTrigger asChild>
                <span className="cursor-pointer ml-2">
                  by{" "}
                  <span className="text-foreground underline underline-offset-2">
                    {ticket.requestor_info?.full_name || "Unknown"}
                  </span>
                </span>
              </PopoverTrigger>

              <PopoverContent
                side="bottom"
                align="start"
                className="w-72 rounded-lg border bg-background p-2 shadow-md"
              >
                <div className="flex flex-col gap-3 text-sm">
                {/* Requestor Info Popover */}
                <span className="text-base font-medium text-foreground">Requestor</span>
                <Separator />
                  {/* Email */}
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">Email</span>
                    <span className="font-medium text-foreground break-all text-right">
                      {ticket.requestor_info?.email || "—"}
                    </span>
                  </div>

                  {/* Joined Date */}
                  <div className="flex justify-between gap-3">
                    <span className="text-muted-foreground">Joined</span>
                    <span className="font-medium text-foreground">
                      {ticket.requestor_info?.date_joined
                        ? formatToIST(ticket.requestor_info.date_joined)
                        : "—"}
                    </span>
                  </div>

                  {/* Phone */}
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">Phone</span>

                    {phone ? (
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-foreground">
                          {phone}
                        </span>

                        <button
                          onClick={handleCopy}
                          className="text-muted-foreground hover:text-foreground transition"
                          aria-label="Copy phone number"
                        >
                          {copied ? (
                            <CopyCheck className="h-4 w-4 text-green-600" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    ) : (
                      <span className="font-medium text-muted-foreground">—</span>
                    )}
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>
      </div>
      
      {/* Edit Ticket Sheet */}
      <CreateTicketSheet 
        open={detailEditSheetOpen}
        onOpenChange={setDetailEditSheetOpen}
        mode="edit"
        ticketData={ticket}
        ticketId={ticket?.id}
        onUpdateSuccess={(updatedTicket) => {
          // Handle local updates if needed
        }}
        onTicketUpdate={onTicketUpdate}
      />
    </div>
  );
}
