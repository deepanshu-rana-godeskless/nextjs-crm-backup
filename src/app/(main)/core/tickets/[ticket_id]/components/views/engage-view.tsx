import React from 'react';
import TwoPaneLayout from '../containers/engage/engage-page';
import { TicketDetails } from '../../types/ticket-details';
export default function EngageView({ ticket }: { ticket: TicketDetails | null }) {
  return <div><TwoPaneLayout ticket={ticket}></TwoPaneLayout></div>;
}