import { ReactNode } from "react";
import ListView from "../views/list-view";
import { TicketsHeader } from "./ticket-header";
import { CreateTicketSheet } from "./create-ticket-sheet";
import CardView from "../views/card-view";
import StackView from "../views/stack-view";
import { TicketFooterPagination } from "./ticket-footer-pagination";
import type { AllTicketsListResponse } from "../../types/ticket";
import { useEffect, useState } from "react";
import { getUserAccessPermissions } from "../../services/index";

interface TicketsViewContainerProps {
    view: string;
    setView?: (view: string) => void;
    apiData: {
        allTicketsList?: AllTicketsListResponse;
        userAccess?: any; // Add userAccess if needed
    };
    loading?: boolean;
    error?: string | null;
    currentPage?: number;
    onPageChange?: (page: number) => void;
    pageSize?: number;
}

export function TicketsViewContainer({
    view,
    apiData,
    loading = false,
    error = null,
    currentPage = 1,
    onPageChange,
    setView,
    pageSize = 10,
}: TicketsViewContainerProps) {
    const [table, setTable] = useState<any>(null);
    const tickets = apiData.allTicketsList?.data?.[0]?.results || [];
    const totalPages = apiData.allTicketsList?.data?.[0]?.total_pages || 1;
    const totalCount = apiData.allTicketsList?.data?.[0]?.count || 0;
    const [isCustomerTrialExpiredState, setIsCustomerTrialExpiredState] = useState<boolean>(false);
    const [createSheetOpen, setCreateSheetOpen] = useState(false);

    useEffect(() => {
        async function fetchPermissions() {
            try {
                const token = localStorage.getItem("access_token");
                if (!token) return;
                const resp = await getUserAccessPermissions(token);
                const flag = resp?.data?.[0]?.is_customer_trial_expired ?? false;
                setIsCustomerTrialExpiredState(!!flag);
            } catch {
                setIsCustomerTrialExpiredState(false);
            }
        }
        fetchPermissions();
    }, []);

    // Extract flags from userAccess
    const userAccessData = apiData.userAccess?.data?.[0] || {};
    const isTicketAllowed = !!userAccessData.is_ticket_allowed;
    const isCustomerTrialExpired = !!userAccessData.is_customer_trail_expired || isCustomerTrialExpiredState;

    return (
        <>
            <TicketsHeader
                view={view}
                onViewChange={setView ? setView : () => { }}
                onCreateTicket={() => setCreateSheetOpen(true)}
                table={table}
                isTicketAllowed={isTicketAllowed}
                isCustomerTrialExpired={isCustomerTrialExpired}
            />
            <CreateTicketSheet open={createSheetOpen} onOpenChange={setCreateSheetOpen} />
            {view === "list" && (
                <ListView
                    tickets={tickets}
                    loading={loading}
                    error={error}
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
                <KanbanView />
            )}
            <TicketFooterPagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalCount={totalCount}
                pageSize={pageSize}
                onPageChange={onPageChange}
            />
        </>
    );
}

function KanbanView() {
    return <div>Kanban/Board View goes here</div>;
}
