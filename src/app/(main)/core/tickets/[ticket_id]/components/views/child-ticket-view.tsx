"use client";

import { useEffect, useState } from "react";
import VisitsListPage from "@/app/(main)/core/visits/page";
import { TicketDetails } from "../../types/ticket-details";
import { authUtils } from "@/lib/auth-utils";
import { getTicketDetails } from "../../services";
import { useTicketSocket } from "../../hooks/useTicketSocket";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarCheck,Clock,ArrowRight} from "lucide-react";
import { getCrmType } from "../../../lib/ticket-utils";
import { Info, List } from "lucide-react";

interface ChildTicketViewProps {
  ticket: TicketDetails;
  setActiveTab?: (tab: string) => void;
}

export default function ChildTicketView({
  ticket: initialTicket,
  setActiveTab,
}: ChildTicketViewProps) {
  const [ticket, setTicket] = useState<TicketDetails>(initialTicket);

  const token = authUtils.getToken();

  useTicketSocket(ticket?.id, token ?? undefined, async (data) => {
    if (data?.type === "update_ticket") {
      if (token && ticket?.id) {
        const updatedTicket = await getTicketDetails(token, ticket.id);

        setTicket(updatedTicket.data?.[0]);
      }
    }
  });

  const visitDetails = ticket?.visit_details ?? [];

  const handleCreateWorkOrder = () => {
    if (setActiveTab) {
      setActiveTab('schedule-visit');
    }
  };

  const crmType = typeof window !== "undefined" ? getCrmType() : undefined;
  if (visitDetails.length === 0) {
    // Check if location has valid coordinates
    const hasValidCoordinates = 
      ticket?.location_address?.latitude?.toString().trim() && 
      ticket?.location_address?.longitude?.toString().trim();

    // If no valid coordinates, show location required message
    if (!hasValidCoordinates) {
      return (
        <div className="h-full flex items-center justify-center p-6 lg:p-8">
          <div className="w-full max-w-4xl">
            <div className="text-center space-y-4">
              <div className="flex items-center justify-center">
                <Info className="w-6 h-6 mr-2" aria-label="Note" />
              </div>
              <p className="text-base text-muted-foreground flex items-center justify-center gap-2">
                There are no child tickets! To create a new child ticket, you need to add a location to the ticket in order to enable the schedule visit tab.
              </p>
            </div>
          </div>
        </div>
      );
    }

    if (crmType !== "GoDeskless") {
      return (
        <div className="h-full flex items-center justify-center p-6 lg:p-8">
          <div className="w-full max-w-4xl">
            <div className="text-center space-y-4">
              <div className="flex items-center justify-center">
                <Info className="w-6 h-6 mr-2" aria-label="Note" />
              </div>
              <p className="text-base text-muted-foreground flex items-center justify-center gap-2">
                All child tickets created will be visible in this tab. You can easily track and manage them here!
              </p>
            </div>
          </div>
        </div>
      );
    }
    return (
      <div className="h-full flex items-center justify-center p-6 lg:p-8">
        <div className="w-full max-w-4xl">
          <div className="text-center space-y-4">
            <Button 
              onClick={handleCreateWorkOrder}
              size="lg" 
              className="px-8 py-3 text-base font-semibold bg-primary hover:bg-primary/90 transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
            >
              <CalendarCheck className="w-5 h-5 mr-2" />
              Create Work Order
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            <p className="text-sm text-muted-foreground">
              <Clock className="w-4 h-4 inline mr-1" />
              Takes less than 2 minutes to schedule
            </p>
          </div>
        </div>
      </div>
    );
  }

  return <VisitsListPage visits={visitDetails} ticket={ticket} />;
}
