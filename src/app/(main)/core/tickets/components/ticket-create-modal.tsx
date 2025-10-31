// Placeholder for create ticket modal
export function TicketCreateModal({ open, onClose }: { open: boolean; onClose: () => void }) {
    if (!open) return null;
    return (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-zinc-900 p-6 rounded shadow-lg">
                <h2 className="text-lg font-bold mb-2">Create Ticket</h2>
                {/* Form fields go here */}
                <button onClick={onClose} className="mt-4 px-4 py-2 rounded bg-primary text-white">Close</button>
            </div>
        </div>
    );
}
