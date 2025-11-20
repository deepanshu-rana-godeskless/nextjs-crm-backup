import { VisitsListPage } from "@/app/(main)/core/visits/page";
import { TicketDetails } from "../../types/ticket-details";
import VisitStackView from "../../../../visits/components/view/visit-list";
import StackView from "../../../../visits/components/view/visit-list";

export default function ChildTicketView({ ticket }: { ticket: TicketDetails | null }) {
  console.log('ticket: ', ticket?.visit_details);
  // return <StackView visits={ticket?.visit_details ?? []} />;
  return <VisitsListPage  visits={ticket?.visit_details ?? []}/>;
}
