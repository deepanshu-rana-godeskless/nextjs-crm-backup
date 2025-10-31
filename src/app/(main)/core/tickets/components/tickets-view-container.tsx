import { ReactNode } from "react";

export function TicketsViewContainer({ view }: { view: string }) {
    // In a real app, fetch ticket data and pass as props
    if (view === "list") return <ListView />;
    if (view === "card") return <CardView />;
    if (view === "kanban") return <KanbanView />;
    return null;
}

function ListView() {
    return <div>List View (table) goes here</div>;
}
function CardView() {
    return <div>Card/Grid View goes here</div>;
}
function KanbanView() {
    return <div>Kanban/Board View goes here</div>;
}
