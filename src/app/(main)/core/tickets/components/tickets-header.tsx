
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { List, Grid2X2, Kanban, AlignJustify, Filter } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
    SearchFilter,
    FromDateFilter,
    ToDateFilter,
    AgentFilter,
    StatusFilter,
    RequestorFilter,
} from "./tickets-filters";
import { ShowColumnsDropdown } from "./show-columns-dropdown";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";

export function TicketsHeader({ view, onViewChange, onCreateTicket, table }: TicketsHeaderProps) {
    const [sheetOpen, setSheetOpen] = useState(false);
    const [fromDate, setFromDate] = useState<Date | undefined>();
    const [toDate, setToDate] = useState<Date | undefined>();
    const [search, setSearch] = useState("");
    const [agent, setAgent] = useState<string | null>(null);
    const [requester, setRequester] = useState<string | null>(null);
    const [status, setStatus] = useState<string | null>(null);

    const handleClearFilters = () => {
        setSearch("");
        setFromDate(undefined);
        setToDate(undefined);
        setAgent(null);
        setRequester(null);
        setStatus(null);
        table?.setGlobalFilter(undefined);
    };
    return (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
            <h1 className="text-2xl font-bold">Tickets</h1>
            <div className="flex items-center gap-2">
                <Button variant="outline" onClick={onCreateTicket}>
                    + New Ticket
                </Button>
                {/* Filter Icon */}
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" aria-label="Filter" onClick={() => setSheetOpen(true)}>
                            <Filter className="w-12 h-12" />
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" align="center">
                        Open Filters
                    </TooltipContent>
                </Tooltip>
                <Tabs value={view} onValueChange={onViewChange} className="ml-2">
                    <TabsList>
                        <TabsTrigger value="list" className="flex items-center gap-1">
                            <List className="w-4 h-4" /> List
                        </TabsTrigger>
                        <TabsTrigger value="card" className="flex items-center gap-1">
                            <Grid2X2 className="w-4 h-4" /> Grid
                        </TabsTrigger>
                        <TabsTrigger value="stack" className="flex items-center gap-1">
                            <AlignJustify className="w-4 h-4" /> Stack
                        </TabsTrigger>
                        <TabsTrigger value="kanban" className="flex items-center gap-1">
                            <Kanban className="w-4 h-4" /> Kanban
                        </TabsTrigger>
                    </TabsList>
                </Tabs>
            </div>
            {/* Sheet for Filters and Columns */}
            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                <SheetContent
                    side="right"
                    className="w-full max-w-md sm:max-w-md px-4 py-2 flex flex-col gap-5 overflow-y-auto"
                >
                    <SheetHeader className="p-2">
                        <SheetTitle className="text-xl font-semibold">Filters</SheetTitle>
                    </SheetHeader>

                    <div className="flex flex-col gap-6">

                        {/* Columns Section only for list view */}
                        {view === "list" && table && (
                            <section className="bg-accent/40 dark:bg-accent p-4 rounded-lg border">
                                <ShowColumnsDropdown table={table} />
                            </section>
                        )}
                        {/* Filters Header */}
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-muted-foreground tracking-wide">
                                FILTERS
                            </span>
                            <button
                                type="button"
                                className="text-xs text-primary underline hover:text-primary/80"
                            >
                                Show applied filters
                            </button>
                        </div>

                        {/* Filters Form */}
                        <form className="grid grid-cols-1 gap-6">
                            <SearchFilter table={table} value={search} onChange={setSearch} />

                            {/* Group date filters for consistent spacing */}
                            <div className="grid grid-cols-2 gap-4">
                                <FromDateFilter date={fromDate} onDateChange={setFromDate} />
                                <ToDateFilter date={toDate} onDateChange={setToDate} />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <AgentFilter value={agent} onChange={setAgent} />
                                <RequestorFilter value={requester} onChange={setRequester} />
                            </div>
                            <StatusFilter value={status} onChange={setStatus} />

                            {/* Divider */}
                            <Separator className="my-2" />

                            <Button type="button" variant="outline" className="w-full mb-2" onClick={handleClearFilters}>
                                Clear
                            </Button>
                            <Button type="submit" className="w-full mt-0">
                                Apply Filters
                            </Button>
                        </form>
                    </div>
                </SheetContent>

            </Sheet>
        </div>
    );
}
