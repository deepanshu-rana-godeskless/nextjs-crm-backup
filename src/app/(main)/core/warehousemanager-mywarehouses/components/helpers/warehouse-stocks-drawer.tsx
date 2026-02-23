import React, { useEffect, useState } from "react";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { WarehouseDetails, WarehouseStock } from "../../types/warehousemanager-mywarehouses";
import { StockFooterPagination } from "./stock-footer-pagination";
import { StockDataTable } from "./stock-data-table";
import { ColumnSelector } from "./column-selector";
import { ALL_COLUMNS } from "../../lib/warehousemanager-mywarehouses-util";
import { getWarehouseAssetList } from "../../services";


interface Props {
    open: boolean;
    warehouseDetails: WarehouseDetails | null
    onClose: () => void;
}

export const WarehouseStockDrawer: React.FC<Props> = ({ open, warehouseDetails, onClose }) => {
    const [visibleColumns, setVisibleColumns] = useState<string[]>(ALL_COLUMNS.map(c => c.key));
    const [stock, setStock] = useState<WarehouseStock[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(1);
    const [count, setCount] = useState(0);
    const [totalPages, setTotalPages] = useState(1);

    // Column toggle logic (multi-select, keep open)
    const [columnsDropdownOpen, setColumnsDropdownOpen] = useState(false);
    
    const handleToggleColumn = (key: string) => {
        setVisibleColumns(cols =>
            cols.includes(key) ? cols.filter(c => c !== key) : [...cols, key]
        );
    }

    const fetchStock = async (pageNum = 1) => {
        setLoading(true);
        setStock([]);
        setError(null);
        try {
            const token = typeof window !== 'undefined' ? (localStorage.getItem('token') || '') : '';
            const payload = {
                warehouse_id: warehouseDetails?.warehouse_id
            }
            const resp = await getWarehouseAssetList(token, pageNum, payload);
            if (resp.status && resp.data && resp.data[0]) {
                setStock(resp.data[0].results);
                setCount(resp.data[0].count);
                setTotalPages(resp.data[0].total_pages);
            } else {
                setStock([]);
                setCount(0);
                setTotalPages(1);
                setError("No stock found");
            }
        } catch (e) {
            setError("Failed to fetch stock");
            setStock([]);
            setCount(0);
            setTotalPages(1);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (open) {
            setPage(1);
            fetchStock(1);
        }
    }, [open]);

    const handlePageChange = (newPage: number) => {
        setPage(newPage);
        fetchStock(newPage);
    };

    return (
        <Drawer open={open} onOpenChange={onClose}>
            <DrawerContent className="max-w-[100vw] w-full right-0 fixed top-20 h-full z-50 p-0 flex flex-col">
                <DrawerHeader className="flex flex-row items-center justify-center border-b px-6 py-4">
                    <DrawerTitle className="flex items-center gap-2 text-lg font-semibold">
                        {warehouseDetails?.warehouse_name || ''}
                        <span className="text-sm bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                            {count} items
                        </span>
                    </DrawerTitle>
                </DrawerHeader>
                <div className="flex flex-col gap-4 p-6 flex-1 overflow-auto">
                    {/* Toolbar: columns */}
                    <div className="flex flex-wrap gap-2 items-center justify-end w-full mb-2">
                        <div className="flex gap-2 items-center">
                            <ColumnSelector
                                columns={ALL_COLUMNS}
                                visibleColumns={visibleColumns}
                                onToggle={handleToggleColumn}
                                open={columnsDropdownOpen}
                                setOpen={setColumnsDropdownOpen}
                            />
                        </div>
                    </div>
                    {/* Table */}
                    <div className="overflow-x-auto">
                        <StockDataTable
                            columns={ALL_COLUMNS}
                            visibleColumns={visibleColumns}
                            stock={stock}
                            page={page}
                            error={error}
                            loading={loading}
                        />
                    </div>
                </div>
                <StockFooterPagination
                    page={page}
                    totalPages={totalPages}
                    loading={loading}
                    onChange={handlePageChange}
                />
            </DrawerContent>
        </Drawer>
    );
};