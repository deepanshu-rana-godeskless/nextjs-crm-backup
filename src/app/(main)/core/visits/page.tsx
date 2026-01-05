"use client"
import { useState } from "react";
import { ChildTicketContainer } from "./components/container/child-ticket-container";
import VisitStackView from "./components/views/visit-list";
import { deleteVisitRequest, deleteVisitResponse, VisitItem } from "./types/visit";
import { TicketDetails } from "../tickets/types/ticket";
import { getTicketDetails } from "../tickets/[ticket_id]/services";
import { authUtils } from "@/lib/auth-utils";
import { toast } from "sonner";
import { deleteVisit } from "./services";

function VisitsListPage({ visits, ticket }: { visits: VisitItem[], ticket: TicketDetails | null }) {
    const [selectedVisits, setSelectedVisits] = useState<number[]>([]);

    // Called when a row checkbox is clicked
    const handleSelectVisit = (visitId: number, checked: boolean) => {
        setSelectedVisits((prev) =>
            checked ? [...prev, visitId] : prev.filter(id => id !== visitId)
        );
    };

    // Select all visits
    const handleSelectAll = (checked: boolean) => {
        if (checked) setSelectedVisits(visits.map(v => v.id));
        else setSelectedVisits([]);
    };
    const handleTicketDeleted = (updatedList: any) => {
        window.location.reload();
    };

    const handleBulkDelete = () => {
        // API call here
        const token = authUtils.getToken();
        if (!token) return;
        (async () => {
            try {
                const payload: deleteVisitRequest = {
                    visit_ids: selectedVisits,
                    ticket_id: ticket?.id || 0
                }
                const res: deleteVisitResponse = await deleteVisit?.(token, payload,);
                console.log("RAW DELETE RESPONSE:", JSON.stringify(res, null, 2));
                if (res?.status) {
                    if (res.data?.[0]?.msg) {
                        toast.success(res.data[0].msg);
                    }
                    if (getTicketDetails && token && ticket?.id) {
                        const updated = await getTicketDetails(token, ticket?.id);
                        handleTicketDeleted?.(updated);
                    }
                } else {
                    let errMsg = "Failed to delete visits";
                    try {
                        if (res?.error?.message) {
                            const parsed = JSON.parse(res.error.message);
                            errMsg = parsed?.error?.msg || errMsg;
                        }
                    } catch (e) {
                        console.error("Error parsing message:", e);
                    }
                    toast.error(errMsg);
                }

            } catch (err) {
                toast.error("Error deleting visits");
            }
        })();
    };

    const handleBulkUpdate = () => {
        console.log("Updating visits:", selectedVisits);
    };

    return (
        <>
            <ChildTicketContainer
                selectedVisits={selectedVisits}
                onSelectAll={handleSelectAll}
                onBulkDelete={handleBulkDelete}
                onBulkUpdate={handleBulkUpdate}
                totalVisits={visits.length}
                ticket={ticket}
            />

            <VisitStackView
                visits={visits}
                selectedVisits={selectedVisits}
                onSelectVisit={handleSelectVisit}
                ticket={ticket}
            />
        </>
    );
}
export default VisitsListPage;