
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { List, Grid2X2, Kanban, AlignJustify } from "lucide-react";

interface TicketsHeaderProps {
    view: string;
    onViewChange: (view: string) => void;
    onCreateTicket: () => void;
}

export function TicketsHeader({ view, onViewChange, onCreateTicket }: TicketsHeaderProps) {
    return (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
            <h1 className="text-2xl font-bold">Tickets</h1>
            <div className="flex items-center gap-2">
                <Button variant="outline" onClick={onCreateTicket}>
                    + New Ticket
                </Button>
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
        </div>
    );
}
