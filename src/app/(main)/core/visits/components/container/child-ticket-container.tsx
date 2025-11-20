export function ChildTicketContainer({
    selectedVisits,
    onSelectAll,
    onBulkDelete,
    onBulkUpdate,
    totalVisits
}: {
    selectedVisits: number[];
    onSelectAll: (checked: boolean) => void;
    onBulkDelete: () => void;
    onBulkUpdate: () => void;
    totalVisits: number;
}) {

    const allSelected = selectedVisits.length === totalVisits;

    return (
        <div className="flex items-center gap-4 p-2 border-b">
            {/* Select All */}
            <input
                type="checkbox"
                checked={allSelected}
                onChange={(e) => onSelectAll(e.target.checked)}
            />

            <span className="text-sm">
                {selectedVisits.length} selected
            </span>

            {/* Delete */}
            <button
                disabled={selectedVisits.length === 0}
                className="px-3 py-1 bg-red-500 text-white rounded disabled:opacity-50"
                onClick={onBulkDelete}
            >
                Delete
            </button>

            {/* Update */}
            <button
                disabled={selectedVisits.length === 0}
                className="px-3 py-1 bg-blue-600 text-white rounded disabled:opacity-50"
                onClick={onBulkUpdate}
            >
                Update
            </button>
        </div>
    );
}
