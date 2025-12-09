import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    Tabs,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs";
import {
    List,
    Grid2X2,
    Kanban,
    AlignJustify,
    Filter,
} from "lucide-react";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import {
    SearchFilter,
    FromDateFilter,
    ToDateFilter,
    AgentFilter,
    StatusFilter,
    RequestorFilter,
} from "../helpers/tickets-filters";
import { ShowColumnsDropdown } from "../helpers/show-columns-dropdown";
import { Separator } from "@/components/ui/separator";
import {
    Tooltip,
    TooltipTrigger,
    TooltipContent,
} from "@/components/ui/tooltip";
import { toast } from "sonner";

interface TicketsHeaderProps {
    view: string;
    onViewChange: (view: string) => void;
    onCreateTicket: () => void;
    table: any;
    isTicketAllowed: boolean;
    isCustomerTrialExpired: boolean;
    filterState: {
        search: string;
        fromDate?: Date;
        toDate?: Date;
        agent: string | null;
        requester: string | null;
        status: string | null;
    };
    setFilterState: React.Dispatch<React.SetStateAction<{
        search: string;
        fromDate?: Date;
        toDate?: Date;
        agent: string | null;
        requester: string | null;
        status: string | null;
    }>>;
    onApplyFilters: () => void;
    onClearFilters: () => void;
}

export function TicketsHeader({
    view,
    onViewChange,
    onCreateTicket,
    table,
    isTicketAllowed,
    isCustomerTrialExpired,
    filterState,
    setFilterState,
    onApplyFilters,
    onClearFilters,
}: TicketsHeaderProps) {

    // Sheet open state
    const [sheetOpen, setSheetOpen] = useState(false);

    // Props for lifted state
    // filterState, setFilterState, onApplyFilters, onClearFilters

    // Handler for ToDate change with validation
    const handleToDateChange = (d: Date | undefined) => {
        if (filterState.fromDate && d && d < filterState.fromDate) {
            toast.error("To Date cannot be before From Date");
            return;
        }
        setFilterState(s => ({ ...s, toDate: d }));
    };

    // Handler for FromDate change (optional: reset ToDate if now invalid)
    const handleFromDateChange = (d: Date | undefined) => {
        setFilterState(s => {
            let newToDate = s.toDate;
            if (d && newToDate && newToDate < d) {
                newToDate = undefined;
            }
            return { ...s, fromDate: d, toDate: newToDate };
        });
    };


    return (
        <div className="flex flex-col gap-3 sm:gap-4 mb-4 px-2 sm:px-0">
            {/* Title + actions */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <h1 className="text-xl sm:text-2xl font-bold">Tickets</h1>

                <div className="flex items-center gap-2">
                    {/* New Ticket – takes full width only on mobile */}
                    {isTicketAllowed && (
                        <Button
                            variant="outline"
                            className="flex-1 sm:flex-initial"
                            onClick={onCreateTicket}
                            disabled={isCustomerTrialExpired}
                        >
                            + New Ticket
                        </Button>
                    )}

                    {/* Filter button – smaller icon */}
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                aria-label="Filter"
                                onClick={() => setSheetOpen(true)}
                                className="shrink-0"
                            >
                                <Filter className="w-5 h-5" />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent side="bottom">Open Filters</TooltipContent>
                    </Tooltip>

                    {/* View tabs – scrollable on tiny screens */}
                    <div className="overflow-x-auto whitespace-nowrap">
                        <Tabs value={view} onValueChange={onViewChange}>
                            <TabsList className="inline-flex h-9 items-center justify-start rounded-md bg-muted p-1 text-muted-foreground">
                                <TabsTrigger
                                    value="list"
                                    className="flex items-center gap-1 data-[state=active]:bg-background data-[state=active]:text-foreground"
                                >
                                    <List className="w-4 h-4" /> List
                                </TabsTrigger>
                                <TabsTrigger
                                    value="card"
                                    className="flex items-center gap-1 data-[state=active]:bg-background data-[state=active]:text-foreground"
                                >
                                    <Grid2X2 className="w-4 h-4" /> Grid
                                </TabsTrigger>
                                <TabsTrigger
                                    value="stack"
                                    className="flex items-center gap-1 data-[state=active]:bg-background data-[state=active]:text-foreground"
                                >
                                    <AlignJustify className="w-4 h-4" /> Stack
                                </TabsTrigger>
                                <TabsTrigger
                                    value="kanban"
                                    className="flex items-center gap-1 data-[state=active]:bg-background data-[state=active]:text-foreground"
                                >
                                    <Kanban className="w-4 h-4" /> Kanban
                                </TabsTrigger>
                            </TabsList>
                        </Tabs>
                    </div>
                </div>
            </div>

            {/* Filter & Columns sheet */}
            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                <SheetContent
                    side="right"
                    className="w-full max-w-[95vw] sm:max-w-md p-2 flex flex-col gap-5 overflow-y-auto"
                >
                    <SheetHeader className="p-2">
                        <SheetTitle className="text-lg sm:text-xl font-semibold">
                            Filters
                        </SheetTitle>
                    </SheetHeader>

                    <div className="flex flex-col gap-5">
                        {/* Show columns – only in list view */}
                        {view === "list" && table && (
                            <section className="bg-accent/40 dark:bg-accent p-3 rounded-lg border">
                                <ShowColumnsDropdown table={table} />
                            </section>
                        )}

                        <form
                            onSubmit={(e) => { e.preventDefault(); setSheetOpen(false); onApplyFilters(); }}
                            className="grid grid-cols-1 gap-5 p-2"
                        >
                            <SearchFilter
                                table={table}
                                value={filterState.search}
                                onChange={v => setFilterState(s => ({ ...s, search: v }))}
                            />

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <FromDateFilter
                                    date={filterState.fromDate}
                                    toDate={filterState.toDate}
                                    onDateChange={handleFromDateChange}
                                />
                                <ToDateFilter
                                    date={filterState.toDate}
                                    fromDate={filterState.fromDate}
                                    onDateChange={handleToDateChange}
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <AgentFilter value={filterState.agent} onChange={v => setFilterState(s => ({ ...s, agent: v }))} />
                                <RequestorFilter value={filterState.requester} onChange={v => setFilterState(s => ({ ...s, requester: v }))} />
                            </div>

                            <StatusFilter value={filterState.status} onChange={v => setFilterState(s => ({ ...s, status: v }))} />

                            <Separator className="my-2" />

                            <Button
                                type="button"
                                variant="outline"
                                className="w-full"
                                onClick={onClearFilters}
                            >
                                Clear
                            </Button>

                            <Button
                                type="submit"
                                className="w-full"
                                disabled={
                                    !filterState.search &&
                                    !filterState.fromDate &&
                                    !filterState.toDate &&
                                    !filterState.agent &&
                                    !filterState.requester &&
                                    !filterState.status
                                }
                            >
                                Apply Filters
                            </Button>
                        </form>
                    </div>
                </SheetContent>
            </Sheet>
        </div>
    );
}