import React from 'react';
import { Badge } from "@/components/ui/badge";
import type { TicketDetails } from '../../types/ticket-details';

interface TopCardProps {
  ticket: TicketDetails | null;
}

function getStatusVariant(status: string) {
  switch (status?.toLowerCase()) {
    case 'resolved':
    case 'closed':
      return 'default' as const;
    case 'open':
    case 'pending':
      return 'secondary' as const;
    case 'reopen':
      return 'destructive' as const;
    default:
      return 'outline' as const;
  }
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
    <div className="flex items-center h-full pl-0">
      <h1 className="text-2xl font-bold text-foreground truncate">
        #{ticket.id} : {ticket.name}
      </h1>
    </div>
  );
}
