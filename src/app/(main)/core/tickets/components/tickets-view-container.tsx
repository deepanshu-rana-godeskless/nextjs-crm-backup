import { ReactNode } from "react";
import ListView from "./views/list-view";
import type { AllTicketsListResponse } from "../types/ticket";

interface TicketsViewContainerProps {
    view: string;
    apiData: {
        allTicketsList?: AllTicketsListResponse;
    };
    loading?: boolean;
    error?: string | null;
    currentPage?: number;
    onPageChange?: (page: number) => void;
}

export function TicketsViewContainer({
    view,
    apiData,
    loading = false,
    error = null,
    currentPage = 1,
    onPageChange
}: TicketsViewContainerProps) {
    // Extract tickets and pagination info from API response
    const tickets = apiData.allTicketsList?.data?.[0]?.results || [];
    const totalPages = apiData.allTicketsList?.data?.[0]?.total_pages || 1;
    const totalCount = apiData.allTicketsList?.data?.[0]?.count || 0;

    if (view === "list") return (
        <ListView
            tickets={tickets}
            loading={loading}
            error={error}
            currentPage={currentPage}
            totalPages={totalPages}
            totalCount={totalCount}
            onPageChange={onPageChange}
        />
    );
    if (view === "card") return <CardView />;
    if (view === "kanban") return <KanbanView />;
    return null;
}

function CardView() {
    return <div>Card/Grid View goes here</div>;
}

function KanbanView() {
    return <div>Kanban/Board View goes here</div>;
}
