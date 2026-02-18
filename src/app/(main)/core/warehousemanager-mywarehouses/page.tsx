"use client";

import { useEffect, useState } from "react";
import { authUtils } from "@/lib/auth-utils";
import { MyWarehousesView } from "./components/views/my-warehouses-view";
import { SpinnerCustom } from "@/components/ui/spinner";
import { getAllWarehousesList, getWarehouseStockTotal } from "./services";
import { WarehousesHeader } from "./components/views/warehouses-header";
import { WarehousesFooterPagination } from "./components/views/warehouses-footer-pagination";
import { WarehousesListResponse, WarehouseStockSummary } from "./types/warehousemanager-mywarehouses";

export default function WarehouseManagerMyWarehousesPage() {
    const token = authUtils.getToken() || '';
    const [loading, setLoading] = useState(true);
    const [warehousesLoading, setWarehousesLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [warehousesList, setWarehousesList] = useState<WarehousesListResponse>(Object);
    const [warehousesStockData, setWarehousesStockData] = useState<WarehouseStockSummary>(Object);
    const [scope, setScope] = useState<string>('my');
    const pageSize = 10;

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
        } finally {
            setLoading(false);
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
                warehousesListRes.data[0].results = warehousesListRes.data[0].results.map((wh: any) => ({
                    ...wh,
                    stockPercent: wh.total_stock > 0 ? Math.round((wh.in_stock / wh.total_stock) * 100) : 0,
                }));
                setWarehousesList(warehousesListRes);
                setCurrentPage(page);
            }
        } catch (err: any) {
            setError(err?.message || 'Failed to load warehouses');
        } finally {
            setWarehousesLoading(false);
            setLoading(false);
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
        <>
            <WarehousesHeader
                scope={scope}
                onScopeChange={handleScopeChange}
            />
            <MyWarehousesView
                warehouseData={warehousesList}
                warehousesStockData={warehousesStockData}
                loading={warehousesLoading}
            />
            <WarehousesFooterPagination
                currentPage={currentPage}
                totalPages={warehousesList?.data?.[0]?.total_pages || 1}
                totalCount={warehousesList?.data?.[0]?.count || 0}
                pageSize={pageSize}
                onPageChange={handlePageChange}
            />
        </>
    );
}
