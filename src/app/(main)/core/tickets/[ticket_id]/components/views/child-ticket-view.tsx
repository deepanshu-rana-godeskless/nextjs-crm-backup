import { VisitsListPage } from "@/app/(main)/core/visits/page";
import { TicketDetails } from "../../types/ticket-details";

export default function ChildTicketView({ ticket }: { ticket: TicketDetails | null }) {
const visitDetails = ticket?.visit_details ?? [];

if (!visitDetails || visitDetails.length === 0) {
  return (
    <div className="p-4 text-center">
      <button
        className="
          px-4 py-2 rounded-md bg-primary 
          text-primary-foreground hover:bg-primary/90
        "
      >
        Create Work Order
      </button>
    </div>
  );
}

return (
  <VisitsListPage visits={visitDetails} ticket={ticket} />
);
}
