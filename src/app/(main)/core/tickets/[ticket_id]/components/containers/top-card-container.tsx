import React from 'react';
import { Card } from "@/components/ui/card";
import TopCard from '../views/topcard-view';
import type { TicketDetails } from '../../types/ticket-details';

interface TopCardContainerProps {
  ticket: TicketDetails | null;
}

export default function TopCardContainer({ ticket }: TopCardContainerProps) {
  return (
    <Card className="w-full p-4 rounded-lg shadow-sm overflow-hidden" style={{ height: '18vh', minHeight: '18vh', maxHeight: '18vh' }}>
      <TopCard ticket={ticket} />
    </Card>
  );
}
