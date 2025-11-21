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
    PlusCircle,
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
    const [sheetOpen, setSheetOpen] = useState(false);

    return (
        <div className="flex flex-col gap-4 mb-4 px-2 sm:px-0">

            {/* Top Row - Title + Tabs + Actions */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                {/* Left: Title */}
                <h1 className="text-xl sm:text-2xl font-bold whitespace-nowrap">
                    Tickets
                </h1>

                {/* Right: Tabs + Filter + Create */}
                <div className="flex flex-wrap items-center gap-3 justify-end">

                    {/* Filter */}
                    <Button
                        variant="outline"
                        onClick={() => setSheetOpen(true)}
                        className="flex items-center gap-2 h-9 px-3"
                    >
                        <Filter className="w-4 h-4" />
                        Filter
                    </Button>

                    <Separator orientation="vertical" className="h-6" />

                    {/* Create */}
                    {isTicketAllowed && (
                        <Button
                            onClick={onCreateTicket}
                            disabled={isCustomerTrialExpired}
                            className="flex items-center gap-2 h-9 px-4 bg-primary text-primary-foreground hover:bg-primary/90 rounded-sm"
                        >
                            <PlusCircle className="w-4 h-4" />
                            Create Ticket
                        </Button>
                    )}

                    {/* Tabs now beside Filter */}
                    <Tabs value={view} onValueChange={onViewChange}>
                        <TabsList className="flex h-10 items-center rounded-md bg-muted px-1 text-muted-foreground">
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

            {/* Sheet for Filters */}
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

                        {/* Column Visibility - Only in List View */}
                        {view === "list" && table && (
                            <section className="bg-accent/40 dark:bg-accent p-3 rounded-lg border">
                                <ShowColumnsDropdown table={table} />
                            </section>
                        )}

                        {/* Filter Title */}
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Filters
                            </span>
                            <button
                                type="button"
                                className="text-xs text-primary underline hover:text-primary/80"
                            >
                                Show applied filters
                            </button>
                        </div>

                        {/* Filter Form */}
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                setSheetOpen(false);
                                onApplyFilters();
                            }}
                            className="grid grid-cols-1 gap-5 p-2"
                        >
                            <SearchFilter
                                table={table}
                                value={filterState.search}
                                onChange={(v) =>
                                    setFilterState((s) => ({ ...s, search: v }))
                                }
                            />

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <FromDateFilter
                                    date={filterState.fromDate}
                                    onDateChange={(d) =>
                                        setFilterState((s) => ({ ...s, fromDate: d }))
                                    }
                                />
                                <ToDateFilter
                                    date={filterState.toDate}
                                    onDateChange={(d) =>
                                        setFilterState((s) => ({ ...s, toDate: d }))
                                    }
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <AgentFilter
                                    value={filterState.agent}
                                    onChange={(v) =>
                                        setFilterState((s) => ({ ...s, agent: v }))
                                    }
                                />
                                <RequestorFilter
                                    value={filterState.requester}
                                    onChange={(v) =>
                                        setFilterState((s) => ({ ...s, requester: v }))
                                    }
                                />
                            </div>

                            <StatusFilter
                                value={filterState.status}
                                onChange={(v) =>
                                    setFilterState((s) => ({ ...s, status: v }))
                                }
                            />

                            <Separator className="my-2" />

                            <Button
                                type="button"
                                variant="outline"
                                className="w-full"
                                onClick={onClearFilters}
                            >
                                Clear
                            </Button>

                            <Button type="submit" className="w-full">
                                Apply Filters
                            </Button>
                        </form>
                    </div>
                </SheetContent>
            </Sheet>
        </div>
    );
}
