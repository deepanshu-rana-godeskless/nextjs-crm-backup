import { ReactNode } from "react";

import ListView from "./views/list-view";
import CardView from "./views/card-view";
import StackView from "./views/stack-view";
import { TicketsFilters } from "./tickets-filters";
import type { AllTicketsListResponse } from "../types/ticket";
import { useEffect, useState } from "react";
import { getUserAccessPermissions } from "../services/index";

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
    // Table state for filters (only used in list view, but passed for consistency)
    const [table, setTable] = useState<any>(null);
    // Extract tickets and pagination info from API response
    const tickets = apiData.allTicketsList?.data?.[0]?.results || [];
    const totalPages = apiData.allTicketsList?.data?.[0]?.total_pages || 1;
    const totalCount = apiData.allTicketsList?.data?.[0]?.count || 0;

    // Trial expired flag state
    const [isCustomerTrialExpired, setIsCustomerTrialExpired] = useState<boolean>(false);

    useEffect(() => {
        async function fetchPermissions() {
            try {
                // You may want to get the token from context/auth utils
                const token = localStorage.getItem("access_token");
                if (!token) return;
                const resp = await getUserAccessPermissions(token);
                // Defensive: check for data[0] and the correct field
                const flag = resp?.data?.[0]?.is_customer_trial_expired ?? false;
                setIsCustomerTrialExpired(!!flag);
            } catch {
                setIsCustomerTrialExpired(false);
            }
        }
        fetchPermissions();
    }, []);

    return (
        <>
            <TicketsFilters table={table} data={tickets} currentPage={currentPage} />
            {view === "list" && (
                <ListView
                    tickets={tickets}
                    loading={loading}
                    error={error}
                    currentPage={currentPage}
                    totalPages={totalPages}
                    totalCount={totalCount}
                    onPageChange={onPageChange}
                    isCustomerTrialExpired={isCustomerTrialExpired}
                    table={table}
                    setTable={setTable}
                />
            )}
            {view === "card" && (
                <CardView
                    tickets={tickets}
                    loading={loading}
                    error={error}
                    currentPage={currentPage}
                    totalPages={totalPages}
                    totalCount={totalCount}
                    onPageChange={onPageChange}
                    isCustomerTrialExpired={isCustomerTrialExpired}
                />
            )}
            {view === "stack" && (
                <StackView
                    tickets={tickets}
                    loading={loading}
                    error={error}
                    currentPage={currentPage}
                    totalPages={totalPages}
                    totalCount={totalCount}
                    onPageChange={onPageChange}
                    isCustomerTrialExpired={isCustomerTrialExpired}
                />
            )}
            {view === "kanban" && <KanbanView />}
        </>
    );
}


function KanbanView() {
    return <div>Kanban/Board View goes here</div>;
}
