import React from 'react';
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Ticket } from "lucide-react";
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
    <>
    <div className="flex items-center h-full gap-3 pl-0">
      <Avatar className="h-10 w-10 bg-primary text-primary-foreground">
        <AvatarFallback className="bg-primary text-primary-foreground">
          <Ticket className="h-6 w-6" style={{ transform: 'rotate(-45deg)' }} />
        </AvatarFallback>
      </Avatar>
      <h1 className="text-2xl font-semibold text-foreground truncate">
        {ticket.name}
      </h1>
    </div>
    </>
  );
}
