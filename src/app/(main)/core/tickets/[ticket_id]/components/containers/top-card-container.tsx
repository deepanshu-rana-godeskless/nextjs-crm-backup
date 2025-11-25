import React from 'react';
import TopCard from '../views/topcard-view';
import type { TicketDetails } from '../../types/ticket-details';

interface TopCardContainerProps {
  ticket: TicketDetails | null;
}

export default function TopCardContainer({ ticket }: TopCardContainerProps) {
  return (
    <div className="w-full p-4 overflow-hidden">
      <TopCard ticket={ticket} />
    </div>
  );
}
