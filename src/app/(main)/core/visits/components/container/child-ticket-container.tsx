import { Checkbox } from "@/components/ui/checkbox";
import { TicketDetails } from "../../../tickets/[ticket_id]/types/ticket-details";
import { Button } from "@/components/ui/button";

export function ChildTicketContainer({
    selectedVisits,
    ticket,
    onSelectAll,
    onBulkDelete,
    onBulkUpdate,
    totalVisits
}: {
    selectedVisits: number[];
    onSelectAll: (checked: boolean) => void;
    onBulkDelete: () => void;
    onBulkUpdate: () => void;
    ticket: TicketDetails | null;
    totalVisits: number;
}) {
    const allSelected = selectedVisits.length === totalVisits;

    return (
        <div className="flex items-center gap-4 p-2 ">
            {/* Select All */}
            <Checkbox
                checked={allSelected}
                onCheckedChange={(checked) => onSelectAll(checked === true)}
            />
            <span className="text-sm">
                {selectedVisits.length} selected
            </span>

            {/* Delete */}
            <Button variant="destructive" size="sm" disabled={selectedVisits.length === 0} onClick={onBulkDelete}>Delete</Button>
            {/* Update */}
            <Button variant="default" size="sm" disabled={selectedVisits.length === 0} onClick={onBulkUpdate}>Update</Button>

        </div>
    );
}
