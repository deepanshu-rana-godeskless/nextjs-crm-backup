import { SpinnerCustom } from "@/components/ui/spinner";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

interface Props {
    columns: { key: string; label: string }[];
    visibleColumns: string[];
    stock: any[];
    page: number;
    error: string | null;
    loading: Boolean;
}

export const StockTable = ({
    columns,
    visibleColumns,
    stock,
    page,
    error,
    loading
}: Props) => {
    return (
        <Table>
            <TableHeader>
                <TableRow>
                    {columns
                        .filter((c) => visibleColumns.includes(c.key))
                        .map((c) => (
                            <TableHead key={c.key} className="text-center">
                                {c.label}
                            </TableHead>
                        ))}
                </TableRow>
            </TableHeader>

            <TableBody>
                {loading ? (
                    <TableRow>
                        <TableCell colSpan={visibleColumns.length} className="text-center py-6">
                            <div className="flex justify-center items-center h-64"><SpinnerCustom /></div>
                        </TableCell>
                    </TableRow>
                ) : stock.length === 0 ? (
                    <TableRow>
                        <TableCell colSpan={visibleColumns.length} className="text-center py-6">
                            {error}
                        </TableCell>
                    </TableRow>
                ) : (
                    stock.map((stk, idx) => (
                        <TableRow key={stk.id}>
                            {visibleColumns.includes("no") && (
                                <TableCell className="text-center">
                                    {(page - 1) * 10 + idx + 1}
                                </TableCell>
                            )}
                            {visibleColumns.includes("name") && (
                                <TableCell className="text-center">{stk.name}</TableCell>
                            )}
                            {visibleColumns.includes("serial_no") && (
                                <TableCell className="text-center">{stk.serial_no}</TableCell>
                            )}
                            {visibleColumns.includes("asset_code") && (
                                <TableCell className="text-center">{stk.asset_code}</TableCell>
                            )}
                            {visibleColumns.includes("status") && (
                                <TableCell className="text-center">{stk.status}</TableCell>
                            )}
                            {visibleColumns.includes("quantity") && (
                                <TableCell className="text-center">{stk.quantity || "-"}</TableCell>
                            )}
                            {visibleColumns.includes("category") && (
                                <TableCell className="text-center">{stk.category}</TableCell>
                            )}
                        </TableRow>
                    ))
                )}
            </TableBody>
        </Table>
    );
};