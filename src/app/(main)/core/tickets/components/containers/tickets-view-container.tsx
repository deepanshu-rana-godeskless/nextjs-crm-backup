import { ReactNode } from "react";
import ListView from "../views/list-view";
import { TicketsHeader } from "./ticket-header";
import { CreateTicketSheet } from "./create-ticket-sheet";
import CardView from "../views/card-view";
import StackView from "../views/stack-view";
import { TicketFooterPagination } from "./ticket-footer-pagination";
import type { AllTicketsListResponse } from "../../types/ticket";
import { useEffect, useState } from "react";
import { getUserAccessPermissions, getAllTicketsList } from "../../services/index";
import type { FilterState } from "../../types/ticket";
import KanbanView from "../views/kanban-view";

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

    // Table instance for columns/filters
    const [table, setTable] = useState<any>(null);
    // Ticket list and loading/error state
    const [tickets, setTickets] = useState<any[]>(apiData.allTicketsList?.data?.[0]?.results || []);
    const [loadingTickets, setLoadingTickets] = useState(false);
    const [ticketsError, setTicketsError] = useState<string | null>(null);
    // Pagination state
    const [currentPageState, setCurrentPageState] = useState(currentPage || 1);
    const [totalPages, setTotalPages] = useState(apiData.allTicketsList?.data?.[0]?.total_pages || 1);
    const [totalCount, setTotalCount] = useState(apiData.allTicketsList?.data?.[0]?.count || 0);
    // Filter state
    const [filterState, setFilterState] = useState<FilterState>({
        search: "",
        fromDate: undefined,
        toDate: undefined,
        agent: null,
        requester: null,
        status: null,
    });
    // Sheet open state
    const [createSheetOpen, setCreateSheetOpen] = useState(false);
    // Customer trial expired state
    const [isCustomerTrialExpiredState, setIsCustomerTrialExpiredState] = useState<boolean>(false);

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

    // Helper to get formatted date string (YYYY-MM-DD)
    const formatDate = (date?: Date) =>
        date ? date.toLocaleDateString("en-CA") : "";

    // Handler for Apply Filters
    const handleApplyFilters = async () => {
        setLoadingTickets(true);
        setTicketsError(null);
        try {
            const token = localStorage.getItem("token");
            if (!token) throw new Error("No token found");
            const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
            const payload = {
                from_date: formatDate(filterState.fromDate),
                to_date: formatDate(filterState.toDate),
                status: filterState.status || "",
                fr_id: filterState.agent || "",
                search_text: filterState.search || "",
                req_id: filterState.requester || "",
                timezone,
            };
            // Call API (page 1 by default)
            const resp = await getAllTicketsList(token, payload, 1);
            if (resp.status && resp.data?.[0]?.results) {
                setTickets(resp.data[0].results);
                setTotalPages(resp.data[0].total_pages || 1);
                setTotalCount(resp.data[0].count || 0);
                setCurrentPageState(1);
            } else {
                setTickets([]);
                setTicketsError("No tickets found or API error.");
            }
        } catch (err: any) {
            setTicketsError(err.message || "Error applying filters.");
        } finally {
            setLoadingTickets(false);
        }
    };

    // Handler for Clear Filters
    const handleClearFilters = async () => {
        setFilterState({
            search: "",
            fromDate: undefined,
            toDate: undefined,
            agent: null,
            requester: null,
            status: null,
        });
        table?.setGlobalFilter(undefined);
        setLoadingTickets(true);
        setTicketsError(null);
        try {
            const token = localStorage.getItem("token");
            if (!token) throw new Error("No token found");
            const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
            const payload = {
                from_date: "",
                to_date: "",
                status: "",
                fr_id: "",
                search_text: "",
                req_id: "",
                timezone,
            };
            const resp = await getAllTicketsList(token, payload, 1);
            if (resp.status && resp.data?.[0]?.results) {
                setTickets(resp.data[0].results);
                setTotalPages(resp.data[0].total_pages || 1);
                setTotalCount(resp.data[0].count || 0);
                setCurrentPageState(1);
            } else {
                setTickets([]);
                setTicketsError("No tickets found or API error.");
            }
        } catch (err: any) {
            setTicketsError(err.message || "Error clearing filters.");
        } finally {
            setLoadingTickets(false);
        }
    };

    // Handler for page change
    const handlePageChange = async (page: number) => {
        setLoadingTickets(true);
        setTicketsError(null);
        try {
            const token = localStorage.getItem("token");
            if (!token) throw new Error("No token found");
            const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
            const payload = {
                from_date: formatDate(filterState.fromDate),
                to_date: formatDate(filterState.toDate),
                status: filterState.status || "",
                fr_id: filterState.agent || "",
                search_text: filterState.search || "",
                req_id: filterState.requester || "",
                timezone,
            };
            const resp = await getAllTicketsList(token, payload, page);
            if (resp.status && resp.data?.[0]?.results) {
                setTickets(resp.data[0].results);
                setTotalPages(resp.data[0].total_pages || 1);
                setTotalCount(resp.data[0].count || 0);
                setCurrentPageState(page);
            } else {
                setTickets([]);
                setTicketsError("No tickets found or API error.");
            }
        } catch (err: any) {
            setTicketsError(err.message || "Error changing page.");
        } finally {
            setLoadingTickets(false);
        }
    };

    // Handler for refreshing ticket list after successful deletion (shared by all views)
    const handleTicketDeleted = async () => {
        setTicketsError(null);
        try {
            const token = localStorage.getItem("token");
            if (!token) throw new Error("No token found");
            const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
            const payload = {
                from_date: formatDate(filterState.fromDate),
                to_date: formatDate(filterState.toDate),
                status: filterState.status || "",
                fr_id: filterState.agent || "",
                search_text: filterState.search || "",
                req_id: filterState.requester || "",
                timezone,
            };
            const resp = await getAllTicketsList(token, payload, currentPageState);
            if (resp.status && resp.data?.[0]?.results) {
                setTickets(resp.data[0].results);
                setTotalPages(resp.data[0].total_pages || 1);
                setTotalCount(resp.data[0].count || 0);
            } else {
                setTickets([]);
                setTicketsError("No tickets found or API error.");
            }
        } catch (err: any) {
            setTicketsError(err.message || "Error refreshing tickets.");
        }
    };

    // Handler for refreshing ticket list after successful creation
    const handleTicketCreated = async () => {
        setLoadingTickets(true);
        setTicketsError(null);
        try {
            const token = localStorage.getItem("token");
            if (!token) throw new Error("No token found");
            const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
            const payload = {
                from_date: formatDate(filterState.fromDate),
                to_date: formatDate(filterState.toDate),
                status: filterState.status || "",
                fr_id: filterState.agent || "",
                search_text: filterState.search || "",
                req_id: filterState.requester || "",
                timezone,
            };
            const resp = await getAllTicketsList(token, payload, currentPageState);
            if (resp.status && resp.data?.[0]?.results) {
                setTickets(resp.data[0].results);
                setTotalPages(resp.data[0].total_pages || 1);
                setTotalCount(resp.data[0].count || 0);
            } else {
                setTickets([]);
                setTicketsError("No tickets found or API error.");
            }
        } catch (err: any) {
            setTicketsError(err.message || "Error refreshing tickets.");
        } finally {
            setLoadingTickets(false);
        }
    };

    return (
        <>
            <TicketsHeader
                view={view}
                onViewChange={setView ? setView : () => { }}
                onCreateTicket={() => setCreateSheetOpen(true)}
                table={table}
                isTicketAllowed={isTicketAllowed}
                isCustomerTrialExpired={isCustomerTrialExpired}
                filterState={filterState}
                setFilterState={setFilterState}
                onApplyFilters={handleApplyFilters}
                onClearFilters={handleClearFilters}
            />
            <CreateTicketSheet 
                open={createSheetOpen} 
                onOpenChange={setCreateSheetOpen}
                onCreateSuccess={handleTicketCreated}
            />
            {view === "list" && (
                <ListView
                    tickets={tickets}
                    loading={loadingTickets}
                    error={ticketsError}
                    isCustomerTrialExpired={isCustomerTrialExpired}
                    table={table}
                    setTable={setTable}
                    currentPage={currentPageState}
                    totalPages={totalPages}
                    totalCount={totalCount}
                    onPageChange={handlePageChange}
                    onTicketDeleted={handleTicketDeleted}
                />
            )}
            {view === "card" && (
                <CardView
                    tickets={tickets}
                    loading={loadingTickets}
                    error={ticketsError}
                    currentPage={currentPageState}
                    totalPages={totalPages}
                    totalCount={totalCount}
                    pageSize={pageSize}
                    onPageChange={handlePageChange}
                    isCustomerTrialExpired={isCustomerTrialExpired}
                    onTicketDeleted={handleTicketDeleted}
                />
            )}
            {view === "stack" && (
                <StackView
                    tickets={tickets}
                    loading={loadingTickets}
                    error={ticketsError}
                    currentPage={currentPageState}
                    totalPages={totalPages}
                    totalCount={totalCount}
                    pageSize={pageSize}
                    onPageChange={handlePageChange}
                    isCustomerTrialExpired={isCustomerTrialExpired}
                    onTicketDeleted={handleTicketDeleted}
                />
            )}
            {view === "kanban" && (
                <KanbanView
                    tickets={tickets}
                    loading={loadingTickets}
                    error={ticketsError}
                    currentPage={currentPageState}
                    totalPages={totalPages}
                    totalCount={totalCount}
                    pageSize={pageSize}
                    onPageChange={handlePageChange}
                    isCustomerTrialExpired={isCustomerTrialExpired}
                    onTicketDeleted={handleTicketDeleted}
                />
            )}
            <TicketFooterPagination
                currentPage={currentPageState}
                totalPages={totalPages}
                totalCount={totalCount}
                pageSize={pageSize}
                onPageChange={handlePageChange}
            />
        </>
    );
}


