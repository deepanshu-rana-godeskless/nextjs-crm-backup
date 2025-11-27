import React from 'react';
import { TicketDetails } from '../../types/ticket-details';
import TimeLine from '../helpers/timeline';
export default function ActivitiesView({ ticket }: { ticket: TicketDetails | null }) {
  return (
    <>
      <div><TimeLine ticket={ticket}></TimeLine></div>
    </>
  );
}
