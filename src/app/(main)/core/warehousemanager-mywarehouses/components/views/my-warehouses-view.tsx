"use client";

import { useEffect, useState } from "react";
import { authUtils } from "@/lib/auth-utils";
import { getAllWarehousesList, getWarehouseStockTotal } from "../../services";
import { WarehousesHeader } from "../helpers/warehouses-header";
import { WarehousesFooterPagination } from "../helpers/warehouses-footer-pagination";
import { WarehouseDetails, WarehousesListResponse, WarehouseStockSummary } from "../../types/warehousemanager-mywarehouses";
import { WarehousesCards } from "../helpers/warehouses-cards";

/**
 * My Warehouses View
 * Main view component displaying the list of warehouses assigned to the warehouse manager.
 */
export function MyWarehousesView() {
    const token = authUtils.getToken() || '';
    const [warehousesLoading, setWarehousesLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [warehousesList, setWarehousesList] = useState<WarehousesListResponse>(Object);
    const [warehousesStockData, setWarehousesStockData] = useState<WarehouseStockSummary>(Object);
    const [scope, setScope] = useState<string>('my');
    const pageSize = 10;
    const [totalPages, setTotalPages] = useState(1);
    const [totalCount, setTotalCount] = useState(0);

    useEffect(() => {
        if (!token) return;
        // Future: Fetch warehouses assigned to the logged-in warehouse manager
        getWarehouseStockSummary();
        fetchWarehousesData(1);
    }, []);

    const getWarehouseStockSummary = async (value = scope) => {
        try {
            const payload = {
                scope: value
            }
            const warehousesStock = await getWarehouseStockTotal(token, payload);
            if (warehousesStock.status && warehousesStock.data) {
                setWarehousesStockData(warehousesStock.data[0]);
            }
        } catch (err: any) {
            setError(err?.message || 'Failed to load warehouses stock summary');
        }
    };

    // --- Fetch warehouses for pagination ---
    const fetchWarehousesData = async (page: number, value = scope) => {
        setWarehousesLoading(true);
        try {
            const token = authUtils.getToken() || '';
            const payload = {
                scope: value
            }
            const warehousesListRes = await getAllWarehousesList(token, page, payload);
            if (warehousesListRes.status && warehousesListRes.data) {
                warehousesListRes.data[0].results = warehousesListRes.data[0].results.map((wh: WarehouseDetails) => ({
                    ...wh,
                    stockPercent: wh.total_stock > 0 ? Math.round((wh.in_stock / wh.total_stock) * 100) : 0,
                }));
                setWarehousesList(warehousesListRes);
                setTotalPages(warehousesListRes?.data?.[0]?.total_pages);
                setTotalCount(warehousesListRes?.data?.[0]?.count);
                setCurrentPage(page);
            }
        } catch (err: any) {
            setError(err?.message || 'Failed to load warehouses');
        } finally {
            setWarehousesLoading(false);
        }
    };

    // Handle page changes
    const handlePageChange = (page: number) => {
        fetchWarehousesData(page);
    };

    const handleScopeChange = (value: string) => {
        setScope(value);
        getWarehouseStockSummary(value);
        fetchWarehousesData(1, value);
    };

    if (error) {
        return <div className="text-red-500">{error}</div>;
    }

    return (
        <>
            <WarehousesHeader
                scope={scope}
                onScopeChange={handleScopeChange}
                warehousesCountData={warehousesStockData}
            />
            <WarehousesCards
                warehouseData={warehousesList}
                warehousesStockData={warehousesStockData}
                isLoading={warehousesLoading}
                scope={scope}
            />
            <WarehousesFooterPagination
                currentPage={currentPage}
                totalPages={totalPages || 1}
                totalCount={totalCount || 0}
                pageSize={pageSize}
                onPageChange={handlePageChange}
            />
        </>
    );
}
