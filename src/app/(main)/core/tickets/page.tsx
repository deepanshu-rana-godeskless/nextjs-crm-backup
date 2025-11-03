"use client"
import { useEffect, useState } from "react";
import {
    validateToken,
    getUserAccessPermissions,
    getRequestorDropdown,
    getTicketPriorities,
    getAssetTypes,
    getServiceCatalog,
    getTicketDropdownV2,
    getTicketListFilterData,
    getAllTicketsList
} from "./services";
import type {
    ValidateTokenResponse,
    UserAccessPermissionsResponse,
    RequestorDropdownResponse,
    TicketPrioritiesResponse,
    AssetTypesResponse,
    ServiceCatalogResponse,
    TicketDropdownV2Response,
    TicketListFilterDataResponse,
    AllTicketsListResponse
} from "./types/ticket";
import { authUtils } from "@/lib/auth-utils";
import { TicketsHeader } from "./components/tickets-header";

import { TicketsViewContainer } from "./components/tickets-view-container";
import { TicketCreateModal } from "./components/ticket-create-modal";
import { SpinnerCustom } from "@/components/ui/spinner";

export default function TicketsPage() {
    const VIEW_KEY = "ticketsView";
    const [view, setView] = useState<string>(() => {
        if (typeof window !== "undefined") {
            return sessionStorage.getItem(VIEW_KEY) || "list";
        }
        return "list";
    });

    // --- API Data State ---
    const [loading, setLoading] = useState(true);
    const [ticketsLoading, setTicketsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [apiData, setApiData] = useState<{
        validateToken?: ValidateTokenResponse;
        userAccess?: UserAccessPermissionsResponse;
        requestors?: RequestorDropdownResponse;
        priorities?: TicketPrioritiesResponse;
        assetTypes?: AssetTypesResponse;
        serviceCatalog?: ServiceCatalogResponse;
        ticketDropdownV2?: TicketDropdownV2Response;
        ticketListFilterData?: TicketListFilterDataResponse;
        allTicketsList?: AllTicketsListResponse;
    }>({});

    useEffect(() => {
        sessionStorage.setItem(VIEW_KEY, view);
    }, [view]);

    // --- Fetch all APIs on mount ---
    useEffect(() => {
        const fetchAll = async () => {
            setLoading(true);
            setError(null);
            try {
                // Use the same token retrieval as dashboard
                const token = authUtils.getToken() || '';
                const [
                    validateTokenRes,
                    userAccessRes,
                    requestorsRes,
                    prioritiesRes,
                    assetTypesRes,
                    serviceCatalogRes,
                    ticketDropdownV2Res,
                    ticketListFilterDataRes,
                    allTicketsListRes
                ] = await Promise.all([
                    validateToken(token),
                    getUserAccessPermissions(token),
                    getRequestorDropdown(token),
                    getTicketPriorities(token),
                    getAssetTypes(token),
                    getServiceCatalog(token),
                    getTicketDropdownV2(token),
                    getTicketListFilterData(token),
                    getAllTicketsList(token, { fr_id: '', search_text: '', status: '' }, 1)
                ]);
                setApiData({
                    validateToken: validateTokenRes,
                    userAccess: userAccessRes,
                    requestors: requestorsRes,
                    priorities: prioritiesRes,
                    assetTypes: assetTypesRes,
                    serviceCatalog: serviceCatalogRes,
                    ticketDropdownV2: ticketDropdownV2Res,
                    ticketListFilterData: ticketListFilterDataRes,
                    allTicketsList: allTicketsListRes
                });
            } catch (err: any) {
                setError(err?.message || 'Failed to load ticket data');
            } finally {
                setLoading(false);
            }
        };
        fetchAll();
    }, []);

    // --- Fetch tickets for pagination ---
    const fetchTicketsData = async (page: number) => {
        setTicketsLoading(true);
        try {
            const token = authUtils.getToken() || '';
            const allTicketsListRes = await getAllTicketsList(
                token,
                { fr_id: '', search_text: '', status: '' },
                page
            );

            setApiData(prevData => ({
                ...prevData,
                allTicketsList: allTicketsListRes
            }));
            setCurrentPage(page);
        } catch (err: any) {
            setError(err?.message || 'Failed to load tickets');
        } finally {
            setTicketsLoading(false);
        }
    };

    // Handle page changes
    const handlePageChange = (page: number) => {
        fetchTicketsData(page);
    };

    // Modal state
    const [showCreate, setShowCreate] = useState(false);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <SpinnerCustom />
            </div>
        );
    }

    if (error) {
        return <div className="text-red-500">{error}</div>;
    }

    return (
        <div className="flex flex-col gap-2 w-full max-w-full">
            <TicketsHeader
                view={view}
                onViewChange={setView}
                onCreateTicket={() => setShowCreate(true)}
            />
            {/* Filters are now integrated in the list view */}
            <TicketsViewContainer
                view={view}
                apiData={apiData}
                loading={loading || ticketsLoading}
                error={error}
                currentPage={currentPage}
                onPageChange={handlePageChange}
            />
            <TicketCreateModal open={showCreate} onClose={() => setShowCreate(false)} />
        </div>
    );
}
