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
    <div className="flex items-center justify-between h-full">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 mb-2">
          <Badge variant="outline" className="text-xs font-mono">
            #{ticket.id}
          </Badge>
          <Badge variant={getStatusVariant(ticket.ticket_status)}>
            {ticket.ticket_status}
          </Badge>
        </div>
        <h1 className="text-lg font-semibold text-foreground truncate pr-4">
          {ticket.name}
        </h1>
        {ticket.description && ticket.description !== '-' && (
          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
            {ticket.description}
          </p>
        )}
      </div>
    </div>
  );
}
