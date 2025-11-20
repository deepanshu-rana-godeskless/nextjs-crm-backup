import { useState } from "react";
import { ChildTicketContainer } from "./components/container/child-ticket-container";
import VisitStackView from "./components/view/visit-list";
import { VisitItem } from "./types/visit";
// export function VisitsListPage({ visits }: { visits: VisitItem[] }) {
//     return <><ChildTicketContainer /><div><VisitStackView visits={visits} ></VisitStackView ></div></>;
// }


export function VisitsListPage({ visits }: { visits: VisitItem[] }) {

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

    const handleBulkDelete = () => {
        console.log("Deleting visits:", selectedVisits);
        // API call here
    };

    const handleBulkUpdate = () => {
        console.log("Updating visits:", selectedVisits);
        // Open modal, pass selectedVisits
    };

    return (
        <>
            <ChildTicketContainer
                selectedVisits={selectedVisits}
                onSelectAll={handleSelectAll}
                onBulkDelete={handleBulkDelete}
                onBulkUpdate={handleBulkUpdate}
                totalVisits={visits.length}
            />

            <VisitStackView
                visits={visits}
                selectedVisits={selectedVisits}
                onSelectVisit={handleSelectVisit}
            />
        </>
    );
}
