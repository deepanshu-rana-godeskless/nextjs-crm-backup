import { Table } from "@tanstack/react-table";
import { TicketsToolbarActions } from "./tickets-toolbar-actions";

interface TicketsFiltersProps<TData> {
    table?: Table<TData>;
    data?: TData[];
    currentPage?: number;
}

export function TicketsFilters<TData>({
    table,
    data = [],
    currentPage = 1
}: TicketsFiltersProps<TData>) {
    return (
        <div className="flex flex-wrap gap-2 mb-4 items-center justify-between">
            {/* Filter controls */}
            <div className="flex flex-wrap gap-2 items-center">
                <button className="px-3 py-1 rounded-md border text-sm">All Types</button>
                <button className="px-3 py-1 rounded-md border text-sm">Facilities</button>
                <button className="px-3 py-1 rounded-md border text-sm">Service Desk</button>
                <input className="border rounded-md px-2 py-1 text-sm" placeholder="Search by text or ticket ID" />
                <button className="px-3 py-1 rounded-md border text-sm">Type</button>
                <button className="px-3 py-1 rounded-md border text-sm">Status</button>
                <button className="px-3 py-1 rounded-md border text-sm">Date</button>
                <button className="px-3 py-1 rounded-md border text-sm">Advanced Filters</button>
            </div>

            {/* Actions */}
            {table && (
                <TicketsToolbarActions
                    table={table}
                    data={data}
                    currentPage={currentPage}
                />
            )}
        </div>
    );
}
