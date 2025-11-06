import { ReactNode } from "react";

import ListView from "./views/list-view";
import { TicketsHeader } from "./tickets-header";
import CardView from "./views/card-view";
import StackView from "./views/stack-view";
// import { SearchFilter, FromDateFilter, ToDateFilter, AgentFilter, StatusFilter, RequestorFilter } from "./tickets-filters";
import type { AllTicketsListResponse } from "../types/ticket";
import { useEffect, useState } from "react";
import { getUserAccessPermissions } from "../services/index";
import KanbanView from "./views/kanban-view";

interface TicketsViewContainerProps {
    view: string;
    setView?: (view: string) => void;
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
    onPageChange,
    setView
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
            <TicketsHeader
                view={view}
                onViewChange={setView ? setView : () => { }}
                onCreateTicket={() => { }}
                table={table}
            />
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
                />
            )}
            {view === "stack" && (
                <StackView
                    tickets={tickets}
                    loading={loading}
                    error={error}
                />
            )}
            {view === "kanban" && (
                <KanbanView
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
        </>
    );
}


