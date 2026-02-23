import { SpinnerCustom } from "@/components/ui/spinner";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";

interface Props {
    columns: { key: string; label: string }[];
    visibleColumns: string[];
    stock: any[];
    page: number;
    error: string | null;
    loading: Boolean;
}

export const StockDataTable = ({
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
                    Array.from({ length: 6 }).map((_, rowIdx) => (
                        <TableRow key={`skeleton-${rowIdx}`}>
                            {columns
                                .filter((c) => visibleColumns.includes(c.key))
                                .map((col) => (
                                    <TableCell key={col.key} className="text-center">
                                        <Skeleton className="h-4 w-24 mx-auto" />
                                    </TableCell>
                                ))}
                        </TableRow>
                    ))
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