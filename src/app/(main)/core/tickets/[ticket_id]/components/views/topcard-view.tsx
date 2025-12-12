import React from 'react';
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Ticket } from "lucide-react";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import type { TicketDetails } from '../../types/ticket-details';

interface TopCardProps {
  ticket: TicketDetails | null;
}

export default function TopCard({ ticket }: TopCardProps) {
  if (!ticket) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        No ticket data available
      </div>
    );
  }

  return (
    <div className="flex items-center h-full gap-3 pl-0 min-w-0">
      <Avatar className="h-10 w-10 bg-primary text-primary-foreground">
        <AvatarFallback className="bg-primary text-primary-foreground">
          <Ticket className="h-6 w-6 -rotate-45" />
        </AvatarFallback>
      </Avatar>

      <Tooltip>
        <TooltipTrigger asChild>
          <h1
            className="
        text-2xl font-semibold text-foreground truncate cursor-default
        min-w-0
        max-w-[70vw] sm:max-w-[75vw] md:max-w-[80vw] lg:max-w-[1000px] xl:max-w-[1200px]
      "
          >
            {ticket.name}
          </h1>
        </TooltipTrigger>

        <TooltipContent side="bottom" className="max-w-xs">
          <p>{ticket.name}</p>
        </TooltipContent>
      </Tooltip>

    </div>
  );
}
