// linked-service-tasks-modal.tsx
"use client";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Link } from "lucide-react";

type Task = {
    id: number;
    form_name: string;
    form_link: string;
};

interface Props {
    open: boolean;
    onClose: () => void;
    tasks: Task[];
    onUnlinkClick: (task: Task) => void;

}

export function LinkedChecklistModal({
    open,
    onClose,
    tasks,
    onUnlinkClick
}: Props) {
    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-3xl p-0 overflow-hidden [&>button]:hidden max-h-[85vh] flex flex-col">
                {/* HEADER */}
                <DialogHeader className="flex items justify-between px-4 py-3 sm:px-6 sm:py-4 border-b from-primary/5 bg-gradient-to-t">
                    <DialogTitle className="text">
                        <div className="flex items-center gap-3 ">
                            <Link />
                            <span className="text-base sm:text-lg font-semibold">
                                Linked Checklists
                            </span>
                        </div>
                    </DialogTitle>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="absolute right-4 top-4"
                        onClick={onClose}
                    >
                        ✕
                    </Button>
                </DialogHeader>

                {/* BODY */}
                <div className="mb-2 py-2 px-6 overflow-y-auto">
                    {tasks.length > 0 ? (
                        <div className="rounded-lg border">
                            <table className="w-full border-collapse">
                                <thead className="border-b bg-muted">
                                    <tr>
                                        <th className="p-3 text-left font-semibold w-20">Sr.No</th>
                                        <th className="p-3 text-left font-semibold">Name</th>
                                        <th className="p-3 text-left font-semibold">Preview</th>
                                        <th className="p-3 text-center font-semibold w-40">
                                            Remove
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {tasks.map((task, index) => (
                                        <tr
                                            key={task.id}
                                            className="border-b last:border-b-0"
                                        >
                                            <td className="p-3">{index + 1}</td>
                                            <td className="p-3">{task.form_name}</td>
                                            <td className="p-3">
                                                <span className="text-sm">
                                                    <a href={task.form_link} className="text-blue-600 underline italic hover:text-blue-800 cursor-pointer" target="_blank" rel="noopener noreferrer">
                                                        Click here
                                                    </a>
                                                </span>
                                            </td>
                                            <td className="p-3 text-center">
                                                <Button
                                                    className="bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-900 dark:text-red-300"
                                                    size="sm"
                                                    onClick={() => onUnlinkClick(task)}
                                                >
                                                    Unlink
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="rounded-lg border p-6 text-center text-muted-foreground">
                            No linked tasks
                        </div>
                    )}
                </div>

            </DialogContent>
        </Dialog>
    );
}
