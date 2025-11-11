// Kanban/board view for tickets
import type { TicketRow } from "../../types/ticket";

interface KanbanViewProps {
    tickets?: TicketRow[];
    loading?: boolean;
    error?: string | null;
    currentPage?: number;
    totalPages?: number;
    totalCount?: number;
    pageSize?: number;
    onPageChange?: (page: number) => void;
    isCustomerTrialExpired?: boolean;
}

export default function KanbanView({
    tickets = [],
    loading = false,
    error = null,
    currentPage = 1,
    totalPages = 1,
    totalCount = 0,
    pageSize = 20,
    onPageChange,
    isCustomerTrialExpired = false,
}: KanbanViewProps) {
    return (
        <div className="w-full space-y-4">
            {/* Error UI consistent with layout */}
            {error && (
                <div className="text-destructive font-medium text-center py-8">
                    {error || "Failed to load tickets"}
                </div>
            )}
            {/* Kanban/Board placeholder */}
            <div className="h-48 flex items-center justify-center text-muted-foreground">
                Kanban/Board View goes here
            </div>
            {/* Pagination always visible when data exists */}
            {totalCount > 0 && onPageChange && (
                <div className="flex justify-center mt-4">
                    {/* Placeholder for pagination controls */}
                    <span>Page {currentPage} of {totalPages}</span>
                </div>
            )}
        </div>
    );
}
