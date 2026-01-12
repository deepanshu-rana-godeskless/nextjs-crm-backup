"use client";

import { useEffect, useState } from "react";
import VisitsListPage from "@/app/(main)/core/visits/page";
import { TicketDetails } from "../../types/ticket-details";
import { authUtils } from "@/lib/auth-utils";
import { getTicketDetails } from "../../services";
import { useTicketSocket } from "../../hooks/useTicketSocket";

export default function ChildTicketView({
  ticket: initialTicket,
}: {
  ticket: TicketDetails;
}) {
  // ✅ 1. Convert prop → state
  const [ticket, setTicket] = useState<TicketDetails>(initialTicket);

    const token = authUtils.getToken();

  useTicketSocket(ticket?.id, token ?? undefined, async (data) => {
    if (data?.type === "update_ticket") {
      if (token && ticket?.id) {
        const updatedTicket = await getTicketDetails(token, ticket.id);

        // 🔥 THIS updates UI everywhere
        setTicket(updatedTicket.data?.[0]);
      }
    }
  });

  const visitDetails = ticket?.visit_details ?? [];

  // ✅ 3. UI stays unchanged
  if (visitDetails.length === 0) {
    return (
      <div className="p-4 text-center">
        <button className="px-4 py-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90">
          Create Work Order
        </button>
      </div>
    );
  }

  return <VisitsListPage visits={visitDetails} ticket={ticket} />;
}
