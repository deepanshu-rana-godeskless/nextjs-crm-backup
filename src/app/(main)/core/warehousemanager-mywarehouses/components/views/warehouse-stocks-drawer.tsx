import React, { useEffect, useState } from "react";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuCheckboxItem } from "@/components/ui/dropdown-menu";
import { formatToIST } from "@/lib/utils";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";
import { Columns2Icon } from "lucide-react";
import { authUtils } from "@/lib/auth-utils";
import { toastError, toastSuccess } from "@/components/ui/sonner";
import { WarehouseDetails, WarehouseStock } from "../../types/warehousemanager-mywarehouses";
import { getWarehouseAssetList } from "../../services";

interface Props {
    open: boolean;
    warehouseDetails: WarehouseDetails | null
    onClose: () => void;
}

const ALL_COLUMNS = [
    { key: "no", label: "No." },
    { key: "name", label: "Name" },
    { key: "serial_no", label: "Serial No." },
    { key: "asset_code", label: "Code" },
    { key: "status", label: "Status" },
    { key: "quantity", label: "Quantity" },
    { key: "category", label: "Inventory Type" },
];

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
                            <DropdownMenu open={columnsDropdownOpen} onOpenChange={setColumnsDropdownOpen}>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="outline" size="sm" className="gap-1">
                                        <Columns2Icon className="size-4" /> Columns
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="start" className="min-w-[180px]">
                                    {ALL_COLUMNS.map(col => (
                                        <DropdownMenuCheckboxItem
                                            key={col.key}
                                            checked={visibleColumns.includes(col.key)}
                                            onCheckedChange={() => handleToggleColumn(col.key)}
                                            onSelect={e => e.preventDefault()}
                                        >
                                            {col.label}
                                        </DropdownMenuCheckboxItem>
                                    ))}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                    {/* Table */}
                    {loading ? (
                        <div className="flex justify-center items-center h-40"><Spinner /></div>
                    ) : (
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        {ALL_COLUMNS.filter(col => visibleColumns.includes(col.key)).map(col => (
                                            <TableHead key={col.key} className="text-center">{col.label}</TableHead>
                                        ))}
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {stock?.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={visibleColumns.length} className="text-center py-6">{error}</TableCell>
                                        </TableRow>
                                    ) : (
                                        stock?.map((stk, idx) => (
                                            <TableRow key={stk.id}>
                                                {visibleColumns.includes("no") && <TableCell className="text-center">{(page - 1) * 10 + idx + 1}</TableCell>}
                                                {visibleColumns.includes("name") && <TableCell className="text-center">{stk.name}</TableCell>}
                                                {visibleColumns.includes("serial_no") && <TableCell className="text-center">{stk.serial_no}</TableCell>}
                                                {visibleColumns.includes("asset_code") && <TableCell className="text-center">{stk.asset_code}</TableCell>}
                                                {visibleColumns.includes("status") && <TableCell className="text-center">{stk.status}</TableCell>}
                                                {visibleColumns.includes("quantity") && <TableCell className="text-center">{stk.quantity || "-"}</TableCell>}
                                                {visibleColumns.includes("category") && <TableCell className="text-center">{stk.category}</TableCell>}
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </div>
                {/* Pagination in footer */}
                <div className="flex justify-center items-center gap-2 px-6 py-1 bg-background">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(page - 1)}
                        disabled={page === 1 || loading}
                    >
                        Previous
                    </Button>
                    <span className="self-center text-sm">Page {page} of {totalPages}</span>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(page + 1)}
                        disabled={page === totalPages || loading}
                    >
                        Next
                    </Button>
                </div>
            </DrawerContent>
        </Drawer>
    );
};