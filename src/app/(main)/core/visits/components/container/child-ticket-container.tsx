import React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { TicketDetails } from "../../../tickets/[ticket_id]/types/ticket-details";
import { Button } from "@/components/ui/button";
import { Trash2, Pencil } from "lucide-react";
import { getCrmType } from "../../../tickets/lib/ticket-utils";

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
    const crmType = React.useMemo(() => getCrmType(), []);

    return (
        <div className="flex items-center justify-between gap-4 p-2 w-full">

            {/* LEFT SECTION */}
            <div className="flex items-center gap-3">
                <Checkbox
                    checked={allSelected}
                    onCheckedChange={(checked) => onSelectAll(checked === true)}
                />
                <span className="text-sm">{selectedVisits.length} selected</span>
            </div>

            {/* RIGHT SECTION */}
            {crmType === "GoDeskless" && (
                <div className="flex items-center gap-2">
                    <Button
                        variant="destructive"
                        size="sm"
                        disabled={selectedVisits.length === 0}
                        onClick={onBulkDelete}
                        className="flex items-center gap-1"
                    >
                        <Trash2 className="w-4 h-4" />
                        Delete
                    </Button>

                    <Button
                        variant="default"
                        size="sm"
                        disabled={selectedVisits.length === 0}
                        onClick={onBulkUpdate}
                        className="flex items-center gap-1"
                    >
                        <Pencil className="w-4 h-4" />
                        Update
                    </Button>
                </div>
            )}

        </div>
    );
}